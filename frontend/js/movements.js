import { apiGet, apiPost } from "./api.js";

const productSelect = document.getElementById("productSelect");
const form = document.getElementById("movementForm");
const tbody = document.getElementById("movementsTbody");

const typeSelect = document.getElementById("typeSelect");
const quantityInput = document.getElementById("quantityInput");
const dateInput = document.getElementById("dateInput");
const noteInput = document.getElementById("noteInput");

const errorBox = document.getElementById("errorBox");
const successBox = document.getElementById("successBox");

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove("hidden");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("hidden");
}

function showSuccess(msg) {
  successBox.textContent = msg;
  successBox.classList.remove("hidden");
  setTimeout(() => successBox.classList.add("hidden"), 1500);
}

function setDefaultDateTimeNow() {
  // datetime-local attend "YYYY-MM-DDTHH:MM"
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const min = String(now.getMinutes()).padStart(2, "0");
  dateInput.value = `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}

async function loadProducts() {
  const products = await apiGet("/products");
  productSelect.innerHTML = products
    .map((p) => `<option value="${p.id}">${p.name}</option>`)
    .join("");
}

function render(rows) {
  tbody.innerHTML = "";
  rows.forEach((m) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="p-2 border">${new Date(m.movement_date).toLocaleString()}</td>
      <td class="p-2 border">${m.product_name}</td>
      <td class="p-2 border">${m.type}</td>
      <td class="p-2 border text-right">${m.quantity}</td>
      <td class="p-2 border">${m.note || ""}</td>
    `;
    tbody.appendChild(tr);
  });
}

async function loadMovements() {
  const rows = await apiGet("/movements");
  render(rows);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearError();

  // 1) Récupération + validation côté frontend (plus clair pour l’utilisateur)
  const product_id = Number(productSelect.value);
  const type = typeSelect.value;
  const quantity = Number(quantityInput.value);
  const movement_date = dateInput.value; // format datetime-local
  const note = noteInput.value?.trim() || null;

  if (!product_id) {
    showError("Veuillez choisir un produit.");
    return;
  }

  if (!["IN", "OUT"].includes(type)) {
    showError("Type invalide (IN ou OUT).");
    return;
  }

  if (!quantityInput.value || Number.isNaN(quantity) || quantity <= 0) {
    showError("Veuillez entrer une quantité valide (> 0).");
    return;
  }

  if (!movement_date) {
    showError("Veuillez choisir une date/heure.");
    return;
  }

  try {
    // 2) Envoi au backend (JSON)
    await apiPost("/movements", {
      product_id,
      type,
      quantity,
      movement_date,
      note,
    });

    showSuccess("Mouvement enregistré");

    // 3) Reset + remettre une date/heure par défaut, plus confortable
    form.reset();
    setDefaultDateTimeNow();

    // 4) Recharger l’historique
    await loadMovements();
  } catch (err) {
    showError(err.message);
  }
});

// Chargement initial
await loadProducts();
await loadMovements();
setDefaultDateTimeNow();
