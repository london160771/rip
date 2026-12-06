import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api/apiClient.js";
import { COLLECTION_REFRESH_MS } from "../config.js";

export function useCollection(token) {
  const [state, setState] = useState({ data: null, error: null, loadedFor: null });
  const [tick, setTick] = useState(0);
  const refresh = useCallback(() => setTick((count) => count + 1), []);

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    const load = () =>
      apiRequest("/v1/collection", { token })
        .then((data) => active && setState({ data, error: null, loadedFor: token }))
        .catch((error) => active && setState((previous) => ({ ...previous, error, loadedFor: token })));
    load();
    const timer = setInterval(load, COLLECTION_REFRESH_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [token, tick]);

  const current = state.loadedFor === token ? state : { data: null, error: null };
  return { data: current.data, error: current.error, refresh };
}
