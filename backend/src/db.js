const Database = require("better-sqlite3");
const path = require("path");
const bcrypt = require("bcryptjs");

const DB_PATH = path.join(__dirname, "..", "data", "pharmaverte.db");
const db = new Database(DB_PATH);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    nom TEXT NOT NULL,
    categorie TEXT NOT NULL,
    prix INTEGER NOT NULL,
    description TEXT,
    ordonnance INTEGER NOT NULL DEFAULT 0,
    stock INTEGER NOT NULL DEFAULT 0,
    icone TEXT DEFAULT '💊'
  );

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_nom TEXT NOT NULL,
    client_telephone TEXT NOT NULL,
    client_adresse TEXT,
    mode_reception TEXT NOT NULL DEFAULT 'livraison',
    statut TEXT NOT NULL DEFAULT 'en_attente',
    methode_paiement TEXT DEFAULT 'non_defini',
    sous_total INTEGER NOT NULL,
    frais_livraison INTEGER NOT NULL DEFAULT 0,
    total INTEGER NOT NULL,
    wave_session_id TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    nom_produit TEXT NOT NULL,
    prix_unitaire INTEGER NOT NULL,
    quantite INTEGER NOT NULL
  );
`);

// Statuts possibles d'une commande, dans l'ordre du cycle de vie :
// en_attente -> confirmee -> en_preparation -> en_livraison -> livree
// (ou "annulee" à tout moment)

function seedProduitsSiVide() {
  const { count } = db.prepare("SELECT COUNT(*) as count FROM products").get();
  if (count > 0) return;

  const produits = [
    ["p001", "Paracétamol 500mg — boîte de 16", "douleur-fievre", 750, "Antalgique et antipyrétique pour douleurs légères à modérées et fièvre.", 0, 42, "💊"],
    ["p002", "Sirop contre la toux sèche — 200ml", "rhume-toux", 2500, "Calme la toux sèche et irritative, formule adulte.", 0, 18, "🍯"],
    ["p003", "Amoxicilline 500mg — boîte de 12", "infections", 1800, "Antibiotique à large spectre. Délivré uniquement sur ordonnance.", 1, 25, "💊"],
    ["p004", "Solution hydroalcoolique 250ml", "hygiene", 1200, "Désinfection rapide des mains sans eau ni savon.", 0, 60, "🧴"],
    ["p005", "Vitamine C effervescente — tube de 20", "vitamines", 2200, "Complément pour renforcer les défenses immunitaires.", 0, 33, "🍊"],
    ["p006", "Pansements assortis — boîte de 40", "premiers-soins", 1000, "Assortiment de tailles pour petites plaies et écorchures.", 0, 50, "🩹"],
    ["p007", "Oméprazole 20mg — boîte de 14", "digestion", 2800, "Traitement des reflux gastriques et brûlures d'estomac. Sur ordonnance.", 1, 15, "💊"],
    ["p008", "Crème hydratante apaisante — 100ml", "dermo", 3200, "Pour peaux sèches et sensibles, sans parfum.", 0, 27, "🧴"],
    ["p009", "Thermomètre digital", "materiel", 4500, "Mesure rapide et précise, écran rétroéclairé.", 0, 12, "🌡️"],
    ["p010", "Sérum physiologique — 20 unidoses", "hygiene", 1500, "Nettoyage nasal et oculaire, adultes et enfants.", 0, 45, "💧"],
    ["p011", "Ibuprofène 400mg — boîte de 20", "douleur-fievre", 900, "Anti-inflammatoire pour douleurs et fièvre.", 0, 38, "💊"],
    ["p012", "Test de grossesse", "materiel", 1500, "Résultat fiable dès le premier jour de retard de règles.", 0, 20, "🧪"]
  ];

  const insert = db.prepare(`
    INSERT INTO products (id, nom, categorie, prix, description, ordonnance, stock, icone)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertAll = db.transaction((rows) => {
    for (const row of rows) insert.run(...row);
  });
  insertAll(produits);

  console.log(`✓ ${produits.length} produits insérés dans la base.`);
}

function seedAdminSiVide() {
  const { count } = db.prepare("SELECT COUNT(*) as count FROM admins").get();
  if (count > 0) return;

  const email = process.env.ADMIN_EMAIL || "admin@pharmaverte.sn";
  const motDePasse = process.env.ADMIN_PASSWORD || "change-ce-mot-de-passe";
  const hash = bcrypt.hashSync(motDePasse, 10);

  db.prepare("INSERT INTO admins (email, password_hash) VALUES (?, ?)").run(email, hash);
  console.log(`✓ Compte admin créé : ${email} (mot de passe défini dans .env)`);
}

seedProduitsSiVide();
seedAdminSiVide();

module.exports = db;
