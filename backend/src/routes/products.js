const express = require("express");
const db = require("../db");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

// GET /api/products?categorie=...&recherche=...
router.get("/", (req, res) => {
  const { categorie, recherche } = req.query;
  let sql = "SELECT * FROM products WHERE 1=1";
  const params = [];

  if (categorie && categorie !== "tous") {
    sql += " AND categorie = ?";
    params.push(categorie);
  }
  if (recherche) {
    sql += " AND (nom LIKE ? OR description LIKE ?)";
    params.push(`%${recherche}%`, `%${recherche}%`);
  }

  const produits = db.prepare(sql).all(...params);
  res.json(produits);
});

// GET /api/products/:id
router.get("/:id", (req, res) => {
  const produit = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  if (!produit) return res.status(404).json({ erreur: "Produit introuvable." });
  res.json(produit);
});

// POST /api/products (admin) — créer un produit
router.post("/", requireAdmin, (req, res) => {
  const { id, nom, categorie, prix, description, ordonnance, stock, icone } = req.body;

  if (!id || !nom || !categorie || prix == null) {
    return res.status(400).json({ erreur: "Champs obligatoires manquants (id, nom, categorie, prix)." });
  }

  try {
    db.prepare(`
      INSERT INTO products (id, nom, categorie, prix, description, ordonnance, stock, icone)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, nom, categorie, prix, description || "", ordonnance ? 1 : 0, stock || 0, icone || "💊");

    res.status(201).json({ message: "Produit créé." });
  } catch (e) {
    res.status(400).json({ erreur: "Un produit avec cet identifiant existe déjà." });
  }
});

// PUT /api/products/:id (admin) — modifier un produit
router.put("/:id", requireAdmin, (req, res) => {
  const existant = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  if (!existant) return res.status(404).json({ erreur: "Produit introuvable." });

  const { nom, categorie, prix, description, ordonnance, stock, icone } = req.body;

  db.prepare(`
    UPDATE products
    SET nom = ?, categorie = ?, prix = ?, description = ?, ordonnance = ?, stock = ?, icone = ?
    WHERE id = ?
  `).run(
    nom ?? existant.nom,
    categorie ?? existant.categorie,
    prix ?? existant.prix,
    description ?? existant.description,
    ordonnance != null ? (ordonnance ? 1 : 0) : existant.ordonnance,
    stock ?? existant.stock,
    icone ?? existant.icone,
    req.params.id
  );

  res.json({ message: "Produit mis à jour." });
});

// DELETE /api/products/:id (admin)
router.delete("/:id", requireAdmin, (req, res) => {
  const resultat = db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
  if (resultat.changes === 0) return res.status(404).json({ erreur: "Produit introuvable." });
  res.json({ message: "Produit supprimé." });
});

module.exports = router;
