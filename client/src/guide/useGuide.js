import { useCallback, useState } from "react";
import { STORAGE_KEYS } from "../config.js";

function readLocalDone() {
  return localStorage.getItem(STORAGE_KEYS.guideDone) === "true";
}

export function useGuide({ userGuideDone, onDone }) {
  const [localDone, setLocalDone] = useState(readLocalDone);
  const [manualOpen, setManualOpen] = useState(false);

  const isOpen = manualOpen || (!localDone && !userGuideDone);

  const close = useCallback(() => {
    localStorage.setItem(STORAGE_KEYS.guideDone, "true");
    setLocalDone(true);
    setManualOpen(false);
    onDone();
  }, [onDone]);

  const open = useCallback(() => setManualOpen(true), []);

  return { isOpen, open, close };
}
