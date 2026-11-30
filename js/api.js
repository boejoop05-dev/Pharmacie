// Configuration et appels vers l'API PharmaVerte
// Si ton backend tourne ailleurs (autre port/domaine), change cette valeur.
const API_BASE = "http://localhost:3000/api";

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

async function apiRequest(chemin, options = {}) {
  const reponse = await fetch(`${API_BASE}${chemin}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });

  const donnees = await reponse.json().catch(() => ({}));

  if (!reponse.ok) {
    throw new Error(donnees.erreur || "Une erreur est survenue.");
  }
  return donnees;
}

function obtenirProduits({ categorie, recherche } = {}) {
  const params = new URLSearchParams();
  if (categorie && categorie !== "tous") params.set("categorie", categorie);
  if (recherche) params.set("recherche", recherche);
  const suffixe = params.toString() ? `?${params.toString()}` : "";
  return apiRequest(`/products${suffixe}`);
}

function creerCommande(payload) {
  return apiRequest("/orders", { method: "POST", body: JSON.stringify(payload) });
}

function lancerPaiement(orderId) {
  return apiRequest("/payment/checkout", { method: "POST", body: JSON.stringify({ order_id: orderId }) });
}

// --- Espace admin ---

function tokenAdmin() {
  return localStorage.getItem("pharmaverte_admin_token");
}

function adminLogin(email, password) {
  return apiRequest("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
}

function apiAdminRequest(chemin, options = {}) {
  return apiRequest(chemin, {
    ...options,
    headers: { Authorization: `Bearer ${tokenAdmin()}`, ...(options.headers || {}) }
  });
}
