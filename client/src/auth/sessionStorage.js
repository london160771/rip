import { STORAGE_KEYS } from "../config.js";

export function readStoredSession() {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEYS.session));
    return session?.wallet && session?.token ? session : null;
  } catch {
    return null;
  }
}

export function storeSession(session) {
  if (session) localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
  else localStorage.removeItem(STORAGE_KEYS.session);
}
