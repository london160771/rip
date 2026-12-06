import { API_URL } from "../config.js";

const NETWORK_ERROR = {
  code: "upstream_unavailable",
  message: "Can't reach the Rip server.",
  retryable: true,
  nextAction: "Try again.",
};

export async function apiRequest(path, { method = "GET", body, token } = {}) {
  const headers = {};
  if (body) headers["content-type"] = "application/json";
  if (token) headers.authorization = `Bearer ${token}`;
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw NETWORK_ERROR;
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw payload?.code ? payload : NETWORK_ERROR;
  return payload;
}
