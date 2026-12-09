// ------------------------------------------------------------
// lib/api.js
// One place that knows the API URL, the token key, and how to
// attach the Authorization header to every request.
// ------------------------------------------------------------

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const TOKEN_KEY = "zephyr_token";

// localStorage only exists in the browser. These guards make the
// helpers safe to import anywhere.
export function getToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token) {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY);
}

/**
 * Call the API and always return a predictable shape.
 *
 *   const result = await apiRequest("/api/leads", { token });
 *   if (!result.ok) { ... }
 *
 * Note: fetch only rejects on network failure. HTTP errors such as
 * 400/401/500 still resolve, so callers must check `ok`.
 */
export async function apiRequest(path, { method = "GET", body, token } = {}) {
  const headers = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));

  return {
    ok: response.ok,
    status: response.status,
    data,
  };
}
