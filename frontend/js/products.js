import { apiGet, apiPost } from "./api.js";

const tbody = document.getElementById("productsTbody");
const refreshBtn = document.getElementById("refreshBtn");
const form = document.getElementById("productForm");
const nameInput = document.getElementById("nameInput");

const errorBox = document.getElementById("errorBox");
const successBox = document.getElementById("successBox");

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("hidden");
}

function showSuccess(message) {
  successBox.textContent = message;
  successBox.classList.remove("hidden");
  setTimeout(() => successBox.classList.add("hidden"), 1500);
}

function render(rows) {
  tbody.innerHTML = "";
  rows.forEach(p => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="p-2 border">${p.id}</td>
      <td class="p-2 border">${p.name}</td>
      <td class="p-2 border">${p.unit}</td>
    `;
    tbody.appendChild(tr);
  });
}

async function loadProducts() {
  clearError();
  try {
    const rows = await apiGet("/products");
    render(rows);
  } catch (err) {
    showError(err.message);
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearError();

  const name = nameInput.value.trim();
  if (!name) {
    showError("Le nom du produit est obligatoire.");
    return;
  }

  try {
    await apiPost("/products", { name });
    nameInput.value = "";
    showSuccess("Produit ajouté.");
    await loadProducts();
  } catch (err) {
    showError(err.message);
  }
});

refreshBtn.addEventListener("click", loadProducts);

loadProducts();
