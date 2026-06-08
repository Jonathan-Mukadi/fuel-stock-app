import { apiGet } from "./api.js";

export async function requireLogin() {
  try {
    await apiGet("/auth/me");
  } catch (err) {
    // pas connecté → redirection
    window.location.href = "./login.html";
  }
}
