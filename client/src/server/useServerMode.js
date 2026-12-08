import { useEffect, useState } from "react";
import { apiRequest } from "../api/apiClient.js";
import { HEALTH_MAX_ATTEMPTS, HEALTH_RETRY_MS } from "../config.js";

export function useServerMode() {
  const [state, setState] = useState({ mode: null, error: null, waking: false });

  useEffect(() => {
    let active = true;
    let timer = null;

    function check(attempt) {
      apiRequest("/health")
        .then((health) => active && setState({ mode: health.mode, error: null, waking: false }))
        .catch((error) => {
          if (!active) return;
          if (attempt + 1 >= HEALTH_MAX_ATTEMPTS) {
            setState({ mode: null, error, waking: false });
            return;
          }
          setState({ mode: null, error: null, waking: true });
          timer = setTimeout(() => check(attempt + 1), HEALTH_RETRY_MS);
        });
    }

    check(0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  return state;
}
