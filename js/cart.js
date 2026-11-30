// Gestion du panier — PharmaVerte
// Le panier est stocké dans localStorage : { "p001": 2, "p003": 1, ... }

const CART_KEY = "pharmaverte_cart";

function lireCartier() {
  try {
    const data = localStorage.getItem(CART_KEY);
    return data ? JSON.parse(data) : {};
  } catch (e) {
    return {};
  }
}

function ecrireCartier(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  mettreAJourCompteurPanier();
}

function ajouterAuPanier(productId, quantite = 1) {
  const cart = lireCartier();
  cart[productId] = (cart[productId] || 0) + quantite;
  ecrireCartier(cart);
  afficherToast("Ajouté au panier ✓");
}

function retirerDuPanier(productId) {
  const cart = lireCartier();
  delete cart[productId];
  ecrireCartier(cart);
}

function modifierQuantite(productId, quantite) {
  const cart = lireCartier();
  if (quantite <= 0) {
    delete cart[productId];
  } else {
    cart[productId] = quantite;
  }
  ecrireCartier(cart);
}

function nombreArticlesPanier() {
  const cart = lireCartier();
  return Object.values(cart).reduce((total, qte) => total + qte, 0);
}

function mettreAJourCompteurPanier() {
  const badge = document.querySelector("[data-cart-count]");
  if (badge) {
    const n = nombreArticlesPanier();
    badge.textContent = n;
    badge.style.display = n > 0 ? "inline-flex" : "none";
  }
}

function formaterPrix(montant) {
  return montant.toLocaleString("fr-FR") + " FCFA";
}

function afficherToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("toast--visible");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove("toast--visible");
  }, 1800);
}

document.addEventListener("DOMContentLoaded", mettreAJourCompteurPanier);
