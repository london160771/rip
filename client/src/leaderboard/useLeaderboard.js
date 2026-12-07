import { useEffect, useState } from "react";
import { apiRequest } from "../api/apiClient.js";

export function useLeaderboard(board, reloadKey) {
  const [state, setState] = useState({ board: null, data: null, error: null });

  useEffect(() => {
    let active = true;
    apiRequest(`/v1/leaderboard?board=${board}`)
      .then((data) => active && setState({ board, data, error: null }))
      .catch((error) => active && setState({ board, data: null, error }));
    return () => {
      active = false;
    };
  }, [board, reloadKey]);

  return state.board === board ? state : { board, data: null, error: null };
}
