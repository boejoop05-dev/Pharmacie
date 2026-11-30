const express = require("express");
const db = require("../db");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();
const FRAIS_LIVRAISON = 1500;

// POST /api/orders — créer une commande à partir du panier
// body: { client: { nom, telephone, adresse, mode }, items: [{ id, quantite }] }
router.post("/", (req, res) => {
  const { client, items } = req.body;

  if (!client?.nom || !client?.telephone || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ erreur: "Informations client ou panier incomplets." });
  }

  // On revérifie prix et stock côté serveur — on ne fait jamais confiance aux prix envoyés par le client
  const lignes = [];
  let sousTotal = 0;

  for (const item of items) {
    const produit = db.prepare("SELECT * FROM products WHERE id = ?").get(item.id);
    if (!produit) {
      return res.status(400).json({ erreur: `Produit inconnu : ${item.id}` });
    }
    if (produit.stock < item.quantite) {
      return res.status(400).json({ erreur: `Stock insuffisant pour "${produit.nom}" (${produit.stock} en stock).` });
    }
    lignes.push({ produit, quantite: item.quantite });
    sousTotal += produit.prix * item.quantite;
  }

  const modeReception = client.mode === "retrait" ? "retrait" : "livraison";
  const fraisLivraison = modeReception === "retrait" ? 0 : FRAIS_LIVRAISON;
  const total = sousTotal + fraisLivraison;

  const creerCommande = db.transaction(() => {
    const resultat = db.prepare(`
      INSERT INTO orders (client_nom, client_telephone, client_adresse, mode_reception, sous_total, frais_livraison, total)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(client.nom, client.telephone, client.adresse || "", modeReception, sousTotal, fraisLivraison, total);

    const orderId = resultat.lastInsertRowid;

    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, nom_produit, prix_unitaire, quantite)
      VALUES (?, ?, ?, ?, ?)
    `);
    const decrementerStock = db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?");

    for (const ligne of lignes) {
      insertItem.run(orderId, ligne.produit.id, ligne.produit.nom, ligne.produit.prix, ligne.quantite);
      decrementerStock.run(ligne.quantite, ligne.produit.id);
    }

    return orderId;
  });

  const orderId = creerCommande();

  res.status(201).json({
    id: orderId,
    sous_total: sousTotal,
    frais_livraison: fraisLivraison,
    total
  });
});

// GET /api/orders (admin) — liste de toutes les commandes
router.get("/", requireAdmin, (req, res) => {
  const commandes = db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all();
  res.json(commandes);
});

// GET /api/orders/:id (admin) — détail d'une commande avec ses articles
router.get("/:id", requireAdmin, (req, res) => {
  const commande = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  if (!commande) return res.status(404).json({ erreur: "Commande introuvable." });

  const articles = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(req.params.id);
  res.json({ ...commande, articles });
});

// PATCH /api/orders/:id/statut (admin) — changer le statut d'une commande
router.patch("/:id/statut", requireAdmin, (req, res) => {
  const statutsValides = ["en_attente", "confirmee", "en_preparation", "en_livraison", "livree", "annulee"];
  const { statut } = req.body;

  if (!statutsValides.includes(statut)) {
    return res.status(400).json({ erreur: `Statut invalide. Valeurs possibles : ${statutsValides.join(", ")}` });
  }

  const resultat = db.prepare("UPDATE orders SET statut = ? WHERE id = ?").run(statut, req.params.id);
  if (resultat.changes === 0) return res.status(404).json({ erreur: "Commande introuvable." });

  res.json({ message: "Statut mis à jour." });
});

module.exports = router;
