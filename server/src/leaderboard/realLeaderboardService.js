import {
  LEADERBOARD_SIZE,
  REAL_LEADERBOARD_CACHE_MS,
  REAL_LEADERBOARD_MAX_PLAYERS,
  REAL_LEADERBOARD_MIN_SETTLED,
} from "../config.js";
import { rankRealLeaderboard, realProfitFromHistory } from "../core/realLeaderboard.js";

export function createRealLeaderboardService({ env, store, jupiter, clock }) {
  let cache = null;

  async function entryFor(player) {
    const positions = await store.realBets.positionsByWallet(player.wallet);
    if (positions.length === 0) return { wallet: player.wallet, profitMicro: 0, settledBets: 0 };
    const history = await jupiter.getHistory(player.wallet);
    return { wallet: player.wallet, ...realProfitFromHistory(history.data ?? [], positions) };
  }

  return {
    async board() {
      if (env.mode !== "real") return { entries: [], minSettled: REAL_LEADERBOARD_MIN_SETTLED };
      const now = clock().getTime();
      if (cache && now - cache.at < REAL_LEADERBOARD_CACHE_MS) return cache.board;
      const players = await store.users.listLeaderboardPlayers(REAL_LEADERBOARD_MAX_PLAYERS);
      const entries = await Promise.all(players.map(entryFor));
      const board = {
        entries: rankRealLeaderboard(entries, { size: LEADERBOARD_SIZE, minSettled: REAL_LEADERBOARD_MIN_SETTLED }),
        minSettled: REAL_LEADERBOARD_MIN_SETTLED,
      };
      cache = { at: now, board };
      return board;
    },
    forget() {
      cache = null;
    },
  };
}
