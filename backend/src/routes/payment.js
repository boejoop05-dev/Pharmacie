const express = require("express");
const db = require("../db");

const router = express.Router();

/**
 * Intégration Wave Checkout API.
 * Documentation officielle : https://docs.wave.com/checkout
 * Endpoint réel : POST https://api.wave.com/v1/checkout/sessions
 *
 * IMPORTANT : cet endpoint nécessite une vraie clé API Wave Business,
 * obtenue après validation de ton compte marchand (KYB) sur business.wave.com.
 * Tant que WAVE_API_KEY n'est pas défini dans le .env, la route fonctionne
 * en MODE SIMULATION : elle ne contacte aucun vrai serveur de paiement et
 * marque directement la commande comme "confirmee". C'est utile pour développer
 * et faire des démonstrations, mais aucun argent ne circule réellement.
 */

// POST /api/payment/checkout — body: { order_id }
router.post("/checkout", async (req, res) => {
  const { order_id } = req.body;
  const commande = db.prepare("SELECT * FROM orders WHERE id = ?").get(order_id);

  if (!commande) {
    return res.status(404).json({ erreur: "Commande introuvable." });
  }

  const cleWave = process.env.WAVE_API_KEY;

  // --- Mode simulation (aucune clé Wave configurée) ---
  if (!cleWave) {
    db.prepare("UPDATE orders SET statut = 'confirmee', methode_paiement = 'simulation' WHERE id = ?")
      .run(order_id);

    return res.json({
      mode: "simulation",
      message: "Paiement simulé avec succès (aucune vraie transaction n'a eu lieu).",
      redirect_url: null
    });
  }

  // --- Mode réel : appel à l'API Wave Checkout ---
  try {
    const reponse = await fetch("https://api.wave.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${cleWave}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: String(commande.total),
        currency: "XOF",
        error_url: process.env.WAVE_ERROR_URL,
        success_url: process.env.WAVE_SUCCESS_URL,
        client_reference: String(order_id)
      })
    });

    const donnees = await reponse.json();

    if (!reponse.ok) {
      console.error("Erreur Wave :", donnees);
      return res.status(502).json({ erreur: "Le service de paiement Wave a renvoyé une erreur.", details: donnees });
    }

    db.prepare("UPDATE orders SET methode_paiement = 'wave', wave_session_id = ? WHERE id = ?")
      .run(donnees.id, order_id);

    res.json({
      mode: "wave",
      redirect_url: donnees.wave_launch_url,
      session_id: donnees.id
    });
  } catch (e) {
    console.error("Erreur réseau Wave :", e);
    res.status(502).json({ erreur: "Impossible de contacter le service de paiement Wave." });
  }
});

/**
 * POST /api/payment/webhook — à exposer publiquement à Wave une fois en production,
 * pour être notifié automatiquement quand un paiement est confirmé côté Wave
 * (au lieu de dépendre uniquement de success_url). Wave signe ses requêtes ;
 * voir "Request signing" dans https://docs.wave.com/checkout pour vérifier la signature
 * avant de faire confiance à ce webhook en production.
 */
router.post("/webhook", (req, res) => {
  const { type, data } = req.body;

  if (type === "checkout.session.completed" && data?.client_reference) {
    db.prepare("UPDATE orders SET statut = 'confirmee' WHERE id = ?").run(data.client_reference);
  }

  res.status(200).send("ok");
});

module.exports = router;
