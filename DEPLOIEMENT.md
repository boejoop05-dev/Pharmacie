# Guide de mise en ligne — PharmaVerte

Ce guide couvre trois choses distinctes : héberger le backend, héberger le frontend, et obtenir un vrai accès Wave. Les deux premières sont purement techniques (les fichiers sont prêts). La troisième est une démarche commerciale que toi seul peux faire, avec tes propres documents.

---

## Partie 1 — Héberger le backend (API + base de données)

### Option recommandée : Render

1. Crée un compte sur https://render.com et pousse le dossier `pharmacie/backend` sur un dépôt GitHub.
2. Sur Render : **New > Blueprint**, connecte le dépôt. Render détecte automatiquement `render.yaml` (déjà présent dans `backend/`) et propose de créer le service.
3. Render te demandera de renseigner les variables marquées `sync: false` dans `render.yaml` : `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `FRONTEND_ORIGIN` (à remplir une fois le frontend en ligne, partie 2), et les variables Wave si tu les as déjà (partie 3).
4. **Point important sur le plan tarifaire** : le plan `starter` (~7 $/mois selon la tarification actuelle de Render, à vérifier sur render.com/pricing) est nécessaire pour le disque persistant qui garde ta base SQLite entre les redéploiements. Le plan gratuit de Render ne supporte PAS de disque persistant : ta base de données serait effacée à chaque redémarrage du service, ce qui n'est pas viable pour un vrai site marchand.
5. Une fois déployé, Render te donne une URL du type `https://pharmaverte-api.onrender.com`. Note-la, tu en auras besoin à la partie 2.

### Alternative : Railway

Railway (https://railway.app) fonctionne sur un principe similaire (détecte Node.js automatiquement, propose des volumes persistants). Les tarifs et limites précises changent régulièrement — vérifie la page pricing actuelle avant de choisir entre Render et Railway.

### Alternative : ton propre serveur (VPS)

Le `Dockerfile` fourni dans `backend/` permet de déployer sur n'importe quel VPS supportant Docker (ex. Contabo, Hetzner, OVH) :

```bash
docker build -t pharmaverte-api .
docker run -d -p 3000:3000 --env-file .env -v $(pwd)/data:/app/data pharmaverte-api
```

---

## Partie 2 — Héberger le frontend (les pages HTML)

### Option recommandée : Netlify

1. Crée un compte sur https://netlify.com
2. **Add new site > Deploy manually**, puis glisse-dépose le dossier `pharmacie` (celui qui contient `index.html`, PAS le dossier `backend`). Le fichier `netlify.toml` déjà présent configure le déploiement.
3. Netlify te donne une URL du type `https://pharmaverte.netlify.app` (personnalisable).

### Étape obligatoire après déploiement des deux côtés

Une fois que tu as tes deux URLs (backend Render + frontend Netlify), fais ces deux modifications :

**Dans `js/api.js`** (frontend), remplace :
```js
const API_BASE = "http://localhost:3000/api";
```
par :
```js
const API_BASE = "https://pharmaverte-api.onrender.com/api"; // ton URL Render réelle
```
Puis redéploie le frontend (redépose le dossier sur Netlify).

**Dans les variables d'environnement de Render** (backend), mets à jour `FRONTEND_ORIGIN` avec ton URL Netlify réelle (`https://pharmaverte.netlify.app`), pour que le CORS autorise les requêtes venant de ton vrai site.

---

## Partie 3 — Obtenir un vrai accès Wave Business (démarche que tu dois faire toi-même)

Ceci est une démarche commerciale/administrative avec Wave — je ne peux ni créer ce compte, ni fournir de documents d'entreprise à ta place.

**Étapes générales** (à confirmer sur le portail officiel, les exigences précises peuvent varier) :

1. Télécharge l'application **Wave Business** (Android/iOS) ou va sur https://business.wave.com
2. Inscris ton entreprise. Prépare généralement à l'avance : ta pièce d'identité, les informations de ton entreprise (nom, activité, adresse), et un numéro de téléphone Wave. Le portail officiel te précisera la liste exacte des documents demandés au moment de l'inscription.
3. Ton compte doit être un compte marchand **"déplafonné"** (vérifié, sans les limites d'un compte particulier) pour accéder aux fonctionnalités API.
4. Le délai d'activation observé est généralement de l'ordre de **5 à 10 jours ouvrés**, mais ce n'est pas une garantie officielle de Wave — ça peut varier.
5. Une fois validé, connecte-toi sur https://business.wave.com, section **Développeurs**, et génère ta clé API (elle ne s'affiche qu'une seule fois — copie-la immédiatement dans un endroit sûr).
6. Colle cette clé dans la variable `WAVE_API_KEY` de ton `.env` (en local) ou dans les variables d'environnement de Render (en production). Le code est déjà prêt à l'utiliser — aucune autre modification n'est nécessaire.

### Si tu veux aller plus vite

Des agrégateurs comme **PayDunya** (developers.paydunya.com) ou **SenePay** (sene-pay.com) proposent une seule intégration qui couvre Wave *et* Orange Money *et* d'autres moyens de paiement, avec un processus d'inscription en ligne parfois plus rapide qu'un compte marchand Wave direct. Le compromis : ils prennent une commission sur chaque transaction, en plus des frais Wave/Orange Money. À toi de comparer selon tes priorités (rapidité de mise en route vs coût par transaction).

---

## Résumé de ce qui est prêt vs à faire

| Élément | Statut |
|---|---|
| Code backend + frontend | ✅ Prêt |
| Fichiers de déploiement (`render.yaml`, `Dockerfile`, `netlify.toml`) | ✅ Prêts |
| Compte Render/Netlify | ⏳ À créer par toi (email + éventuellement carte bancaire pour le plan payant) |
| Compte Wave Business | ⏳ À créer par toi (pièces d'identité/entreprise, délai de validation) |
| Mise à jour des URLs après déploiement | ⏳ Deux modifications à faire une fois les comptes créés (détaillées ci-dessus) |
