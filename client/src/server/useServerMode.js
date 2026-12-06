import { useEffect, useState } from "react";
import { apiRequest } from "../api/apiClient.js";

export function useServerMode() {
  const [state, setState] = useState({ mode: null, error: null });

  useEffect(() => {
    let active = true;
    apiRequest("/health")
      .then((health) => active && setState({ mode: health.mode, error: null }))
      .catch((error) => active && setState({ mode: null, error }));
    return () => {
      active = false;
    };
  }, []);

  return state;
}
