// --- Connexion / session ---

function estConnecte() {
  return !!tokenAdmin();
}

function afficherVueSelonSession() {
  document.getElementById("vue-login").style.display = estConnecte() ? "none" : "flex";
  document.getElementById("vue-dashboard").style.display = estConnecte() ? "block" : "none";
  if (estConnecte()) {
    chargerProduits();
    chargerCommandes();
  }
}

document.getElementById("form-login").addEventListener("submit", async (e) => {
  e.preventDefault();
  const erreurEl = document.getElementById("login-erreur");
  erreurEl.classList.remove("visible");

  try {
    const { token } = await adminLogin(
      document.getElementById("boejoop05@gmail.com").value,
      document.getElementById("Medoune2004").value
    );
    localStorage.setItem("pharmaverte_admin_token", token);
    afficherVueSelonSession();
  } catch (err) {
    erreurEl.textContent = err.message;
    erreurEl.classList.add("visible");
  }
});

document.getElementById("btn-deconnexion").addEventListener("click", () => {
  localStorage.removeItem("pharmaverte_admin_token");
  afficherVueSelonSession();
});

// --- Onglets ---

document.querySelectorAll(".tabs button").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tabs button").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".admin-panel").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`panel-${btn.dataset.tab}`).classList.add("active");
  });
});

// --- Produits ---

function remplirSelectCategories(selectEl, valeurSelectionnee) {
  selectEl.innerHTML = CATEGORIES.map(c =>
    `<option value="${c.id}" ${c.id === valeurSelectionnee ? "selected" : ""}>${c.nom}</option>`
  ).join("");
}

async function chargerProduits() {
  const corps = document.getElementById("corps-table-produits");
  corps.innerHTML = `<tr><td colspan="6">Chargement…</td></tr>`;

  try {
    const produits = await apiAdminRequest("/products");
    document.getElementById("compteur-produits").textContent = `${produits.length} produits`;

    corps.innerHTML = produits.map(p => `
      <tr>
        <td>${p.icone} ${p.nom}</td>
        <td>${CATEGORIES.find(c => c.id === p.categorie)?.nom || p.categorie}</td>
        <td>${formaterPrixLocal(p.prix)}</td>
        <td>${p.stock}</td>
        <td>${p.ordonnance ? "Oui" : "Non"}</td>
        <td class="table-actions">
          <button data-editer="${p.id}">Modifier</button>
          <button data-supprimer="${p.id}">Supprimer</button>
        </td>
      </tr>
    `).join("");
  } catch (e) {
    corps.innerHTML = `<tr><td colspan="6">Erreur de chargement : ${e.message}</td></tr>`;
  }
}

function formaterPrixLocal(montant) {
  return montant.toLocaleString("fr-FR") + " FCFA";
}

// Ouverture du modal — création
document.getElementById("btn-nouveau-produit").addEventListener("click", () => {
  document.getElementById("titre-modal-produit").textContent = "Nouveau produit";
  document.getElementById("form-produit").reset();
  document.getElementById("produit-id-original").value = "";
  document.getElementById("produit-id").disabled = false;
  document.getElementById("produit-icone").value = "💊";
  remplirSelectCategories(document.getElementById("produit-categorie"), CATEGORIES[0].id);
  document.getElementById("produit-erreur").classList.remove("visible");
  document.getElementById("modal-produit").classList.add("active");
});

// Ouverture du modal — édition
document.getElementById("corps-table-produits").addEventListener("click", async (e) => {
  const btnEditer = e.target.closest("[data-editer]");
  const btnSupprimer = e.target.closest("[data-supprimer]");

  if (btnEditer) {
    const produits = await apiAdminRequest("/products");
    const produit = produits.find(p => p.id === btnEditer.dataset.editer);
    if (!produit) return;

    document.getElementById("titre-modal-produit").textContent = "Modifier le produit";
    document.getElementById("produit-id-original").value = produit.id;
    document.getElementById("produit-id").value = produit.id;
    document.getElementById("produit-id").disabled = true; // l'identifiant ne se change pas après création
    document.getElementById("produit-nom").value = produit.nom;
    document.getElementById("produit-prix").value = produit.prix;
    document.getElementById("produit-stock").value = produit.stock;
    document.getElementById("produit-icone").value = produit.icone;
    document.getElementById("produit-description").value = produit.description || "";
    document.getElementById("produit-ordonnance").checked = !!produit.ordonnance;
    remplirSelectCategories(document.getElementById("produit-categorie"), produit.categorie);
    document.getElementById("produit-erreur").classList.remove("visible");
    document.getElementById("modal-produit").classList.add("active");
  }

  if (btnSupprimer) {
    if (!confirm("Supprimer définitivement ce produit ?")) return;
    try {
      await apiAdminRequest(`/products/${btnSupprimer.dataset.supprimer}`, { method: "DELETE" });
      chargerProduits();
    } catch (err) {
      alert(err.message);
    }
  }
});

document.getElementById("btn-annuler-produit").addEventListener("click", () => {
  document.getElementById("modal-produit").classList.remove("active");
});

document.getElementById("form-produit").addEventListener("submit", async (e) => {
  e.preventDefault();
  const erreurEl = document.getElementById("produit-erreur");
  erreurEl.classList.remove("visible");

  const idOriginal = document.getElementById("produit-id-original").value;
  const payload = {
    id: document.getElementById("produit-id").value,
    nom: document.getElementById("produit-nom").value,
    categorie: document.getElementById("produit-categorie").value,
    prix: Number(document.getElementById("produit-prix").value),
    stock: Number(document.getElementById("produit-stock").value),
    icone: document.getElementById("produit-icone").value || "💊",
    description: document.getElementById("produit-description").value,
    ordonnance: document.getElementById("produit-ordonnance").checked
  };

  try {
    if (idOriginal) {
      await apiAdminRequest(`/products/${idOriginal}`, { method: "PUT", body: JSON.stringify(payload) });
    } else {
      await apiAdminRequest("/products", { method: "POST", body: JSON.stringify(payload) });
    }
    document.getElementById("modal-produit").classList.remove("active");
    chargerProduits();
  } catch (err) {
    erreurEl.textContent = err.message;
    erreurEl.classList.add("visible");
  }
});

// --- Commandes ---

const STATUTS = [
  { id: "en_attente", nom: "En attente" },
  { id: "confirmee", nom: "Confirmée" },
  { id: "en_preparation", nom: "En préparation" },
  { id: "en_livraison", nom: "En livraison" },
  { id: "livree", nom: "Livrée" },
  { id: "annulee", nom: "Annulée" }
];

async function chargerCommandes() {
  const corps = document.getElementById("corps-table-commandes");
  corps.innerHTML = `<tr><td colspan="6">Chargement…</td></tr>`;

  try {
    const commandes = await apiAdminRequest("/orders");
    document.getElementById("compteur-commandes").textContent = `${commandes.length} commandes`;

    corps.innerHTML = commandes.map(c => `
      <tr>
        <td>#${c.id}</td>
        <td>${c.client_nom}<br><span style="color:var(--ink-soft); font-size:0.82rem">${c.client_telephone}</span></td>
        <td>${c.mode_reception === "retrait" ? "Retrait" : "Livraison"}</td>
        <td>${formaterPrixLocal(c.total)}</td>
        <td>
          <select data-statut="${c.id}">
            ${STATUTS.map(s => `<option value="${s.id}" ${s.id === c.statut ? "selected" : ""}>${s.nom}</option>`).join("")}
          </select>
        </td>
        <td style="color:var(--ink-soft); font-size:0.85rem">${new Date(c.created_at).toLocaleString("fr-FR")}</td>
      </tr>
    `).join("");
  } catch (e) {
    corps.innerHTML = `<tr><td colspan="6">Erreur de chargement : ${e.message}</td></tr>`;
  }
}

document.getElementById("corps-table-commandes").addEventListener("change", async (e) => {
  const select = e.target.closest("[data-statut]");
  if (!select) return;

  try {
    await apiAdminRequest(`/orders/${select.dataset.statut}/statut`, {
      method: "PATCH",
      body: JSON.stringify({ statut: select.value })
    });
    afficherToastAdmin("Statut mis à jour ✓");
  } catch (err) {
    alert(err.message);
  }
});

function afficherToastAdmin(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("toast--visible");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("toast--visible"), 1800);
}

afficherVueSelonSession();
