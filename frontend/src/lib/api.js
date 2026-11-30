import { translateApiError } from "./api-errors.js";

export const adminFlagKey = "supcars.admin";

let csrfToken = null;

export async function request(url, options = {}) {
  const headers = new Headers(options.headers);
  const language = localStorage.getItem("supcars.language") === "en" ? "en" : "fr";
  headers.set("X-Site-Language", language);
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (csrfToken && options.method && options.method !== "GET") {
    headers.set("X-CSRF-Token", csrfToken);
  }
  let response;
  try {
    response = await fetch(url, { ...options, headers, credentials: "same-origin" });
  } catch (cause) {
    const message = language === "en"
      ? "Unable to reach the server. Check your connection and try again."
      : "Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.";
    throw new Error(message, { cause });
  }
  if (response.status === 204) return null;

  const invalidResponse = language === "en"
    ? "The server returned an invalid response."
    : "Le serveur a renvoyé une réponse invalide.";
  let result;
  try {
    result = await response.json();
  } catch (cause) {
    if (response.ok) {
      throw new Error(invalidResponse, { cause });
    }
    result = {};
  }
  if (!result || typeof result !== "object" || Array.isArray(result)) {
    const error = new Error(invalidResponse);
    error.status = response.status;
    throw error;
  }
  if (!response.ok) {
    const fallback = language === "en"
      ? `The request failed (HTTP ${response.status}).`
      : `La requête a échoué (HTTP ${response.status}).`;
    const error = new Error(result.error ? translateApiError(result.error, language) : fallback);
    error.status = response.status;
    throw error;
  }
  if (result.csrfToken) csrfToken = result.csrfToken;
  return result;
}

export function sendJson(method, url, data = {}) {
  return request(url, { method, body: JSON.stringify(data) });
}

export async function fetchSession() {
  try {
    return await request("/api/auth/me");
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

