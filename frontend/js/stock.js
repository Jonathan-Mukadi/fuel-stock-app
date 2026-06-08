import { apiGet } from "./api.js";

const tbody = document.getElementById("stockTbody");
const errorBox = document.getElementById("errorBox");
const refreshBtn = document.getElementById("refreshBtn");

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("hidden");
}

function render(rows) {
  tbody.innerHTML = "";
  rows.forEach(r => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="p-2 border">${r.product_name}</td>
      <td class="p-2 border text-right">${r.stock}</td>
    `;
    tbody.appendChild(tr);
  });
}

async function loadStock() {
  clearError();
  try {
    const rows = await apiGet("/stock");
    render(rows);
  } catch (err) {
    showError(err.message);
  }
}

refreshBtn.addEventListener("click", loadStock);
loadStock();
