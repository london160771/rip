import { STORAGE_KEYS } from "../config.js";

export function savePack(view) {
  sessionStorage.setItem(STORAGE_KEYS.packPrefix + view.pack.id, JSON.stringify(view));
}

export function loadPack(id) {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEYS.packPrefix + id));
  } catch {
    return null;
  }
}
