// Catalogue produits — PharmaVerte
// Chaque produit : id, nom, categorie, prix (FCFA), description, ordonnance (bool), stock, icone (emoji simple en attendant de vraies photos)

const PRODUCTS = [
  {
    id: "p001",
    nom: "Paracétamol 500mg — boîte de 16",
    categorie: "douleur-fievre",
    prix: 750,
    description: "Antalgique et antipyrétique pour douleurs légères à modérées et fièvre.",
    ordonnance: false,
    stock: 42,
    icone: "💊"
  },
  {
    id: "p002",
    nom: "Sirop contre la toux sèche — 200ml",
    categorie: "rhume-toux",
    prix: 2500,
    description: "Calme la toux sèche et irritative, formule adulte.",
    ordonnance: false,
    stock: 18,
    icone: "🍯"
  },
  {
    id: "p003",
    nom: "Amoxicilline 500mg — boîte de 12",
    categorie: "infections",
    prix: 1800,
    description: "Antibiotique à large spectre. Délivré uniquement sur ordonnance.",
    ordonnance: true,
    stock: 25,
    icone: "💊"
  },
  {
    id: "p004",
    nom: "Solution hydroalcoolique 250ml",
    categorie: "hygiene",
    prix: 1200,
    description: "Désinfection rapide des mains sans eau ni savon.",
    ordonnance: false,
    stock: 60,
    icone: "🧴"
  },
  {
    id: "p005",
    nom: "Vitamine C effervescente — tube de 20",
    categorie: "vitamines",
    prix: 2200,
    description: "Complément pour renforcer les défenses immunitaires.",
    ordonnance: false,
    stock: 33,
    icone: "🍊"
  },
  {
    id: "p006",
    nom: "Pansements assortis — boîte de 40",
    categorie: "premiers-soins",
    prix: 1000,
    description: "Assortiment de tailles pour petites plaies et écorchures.",
    ordonnance: false,
    stock: 50,
    icone: "🩹"
  },
  {
    id: "p007",
    nom: "Oméprazole 20mg — boîte de 14",
    categorie: "digestion",
    prix: 2800,
    description: "Traitement des reflux gastriques et brûlures d'estomac. Sur ordonnance.",
    ordonnance: true,
    stock: 15,
    icone: "💊"
  },
  {
    id: "p008",
    nom: "Crème hydratante apaisante — 100ml",
    categorie: "dermo",
    prix: 3200,
    description: "Pour peaux sèches et sensibles, sans parfum.",
    ordonnance: false,
    stock: 27,
    icone: "🧴"
  },
  {
    id: "p009",
    nom: "Thermomètre digital",
    categorie: "materiel",
    prix: 4500,
    description: "Mesure rapide et précise, écran rétroéclairé.",
    ordonnance: false,
    stock: 12,
    icone: "🌡️"
  },
  {
    id: "p010",
    nom: "Sérum physiologique — 20 unidoses",
    categorie: "hygiene",
    prix: 1500,
    description: "Nettoyage nasal et oculaire, adultes et enfants.",
    ordonnance: false,
    stock: 45,
    icone: "💧"
  },
  {
    id: "p011",
    nom: "Ibuprofène 400mg — boîte de 20",
    categorie: "douleur-fievre",
    prix: 900,
    description: "Anti-inflammatoire pour douleurs et fièvre.",
    ordonnance: false,
    stock: 38,
    icone: "💊"
  },
  {
    id: "p012",
    nom: "Test de grossesse",
    categorie: "materiel",
    prix: 1500,
    description: "Résultat fiable dès le premier jour de retard de règles.",
    ordonnance: false,
    stock: 20,
    icone: "🧪"
  }
];

const CATEGORIES = [
  { id: "douleur-fievre", nom: "Douleur & fièvre", icone: "💊" },
  { id: "rhume-toux", nom: "Rhume & toux", icone: "🤧" },
  { id: "infections", nom: "Infections", icone: "🦠" },
  { id: "digestion", nom: "Digestion", icone: "🍽️" },
  { id: "dermo", nom: "Peau", icone: "🧴" },
  { id: "vitamines", nom: "Vitamines", icone: "🍊" },
  { id: "hygiene", nom: "Hygiène", icone: "🧼" },
  { id: "premiers-soins", nom: "Premiers soins", icone: "🩹" },
  { id: "materiel", nom: "Matériel médical", icone: "🌡️" }
];
