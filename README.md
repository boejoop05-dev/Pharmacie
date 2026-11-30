# PharmaVerte — Site e-commerce de pharmacie

Site complet : frontend (HTML/CSS/JS) + backend (Node.js/Express + SQLite) + paiement Wave + panneau d'administration.

## Structure

```text
pharmacie/
├── index.html, catalogue.html, panier.html   → pages publiques
├── admin.html                                → panneau d'administration
├── css/style.css                             → tout le style
├── js/
│   ├── api.js      → appels vers le backend
│   ├── cart.js     → panier client (localStorage)
│   └── admin.js    → logique du panneau admin
└── backend/
    ├── server.js
    ├── .env.example  → à copier en .env
    ├── data/         → contient la base SQLite (créée automatiquement)
    └── src/
        ├── db.js               → schéma + données de démo
        ├── routes/products.js  → catalogue (public + admin)
        ├── routes/orders.js    → commandes (création publique, gestion admin)
        ├── routes/auth.js      → connexion admin
        ├── routes/payment.js   → paiement Wave (réel + simulation)
        └── middleware/auth.js  → protection des routes admin
```

## 1. Lancer le backend

Il te faut **Node.js 18 ou plus récent** (vérifie avec `node --version`).

```bash
cd pharmacie/backend
cp .env.example .env
npm install
npm start
```

Au premier lancement, le fichier `data/pharmaverte.db` est créé automatiquement avec :

- les 12 produits de démonstration
- un compte admin (email/mot de passe définis dans `.env`, valeurs par défaut : `admin@pharmaverte.sn` / à changer)

Le serveur tourne alors sur **<http://localhost:3000>**.

## 2. Lancer le frontend

Le plus simple dans VS Code : extension **Live Server**, clic droit sur `index.html` → `Open with Live Server`. Il tournera en général sur `http://127.0.0.1:5500`.

Si Live Server utilise un autre port, mets-le à jour dans `backend/.env` (`FRONTEND_ORIGIN`) pour que le CORS l'autorise, puis redémarre le backend.

## 3. Utiliser le panneau admin

Va sur `http://127.0.0.1:5500/admin.html` (ou l'équivalent selon ton port Live Server), connecte-toi avec l'email/mot de passe de ton `.env`. Tu peux :

- **Produits** : créer, modifier, supprimer des produits, gérer le stock
- **Commandes** : voir toutes les commandes et changer leur statut (en attente → confirmée → en préparation → en livraison → livrée)

## 4. Le paiement Wave — ce qui est réel et ce qui ne l'est pas

Le code dans `backend/src/routes/payment.js` appelle le vrai point d'entrée documenté de l'API Wave (`https://api.wave.com/v1/checkout/sessions`, voir <https://docs.wave.com/checkout>).

**Mais** cette API exige une vraie clé, que Wave ne délivre qu'après validation de ton entreprise (KYB) sur <https://business.wave.com>. Je ne peux pas créer ce compte à ta place — c'est une démarche commerciale/administrative, pas technique.

Deux situations :

- **`WAVE_API_KEY` vide dans `.env`** (par défaut) → le site fonctionne en **mode simulation** : la commande est directement marquée "confirmée", aucun vrai paiement n'a lieu. Pratique pour développer et faire des démos.
- **`WAVE_API_KEY` renseignée** → le site appelle réellement Wave et redirige le client vers la vraie page de paiement Wave.

Si obtenir un compte Wave Business prend du temps, des agrégateurs comme **PayDunya** ou **SenePay** permettent d'accepter Wave *et* Orange Money avec une seule intégration, souvent plus vite qu'un compte marchand Wave direct — à évaluer selon tes délais.

## 5. Limites à connaître

- La base SQLite est un simple fichier local : parfaite pour développer, mais pour un vrai site en production il faudra héberger le backend sur un serveur (Render, Railway, VPS…) — pas juste sur ton ordinateur.
- Il n'y a pas encore d'envoi de SMS/email de confirmation au client après commande.
- Le webhook Wave (`/api/payment/webhook`) reçoit les confirmations de paiement automatiques, mais en production il faut vérifier la signature de chaque requête Wave avant de lui faire confiance (voir "Request signing" dans la doc Wave) — actuellement le code fait confiance à toute requête reçue sur cette route, ce qui est correct en développement mais à sécuriser avant mise en ligne réelle.
