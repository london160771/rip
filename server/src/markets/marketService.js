import { DEFAULT_PACK_THEME, POOL_CACHE_MS } from "../config.js";
import { buildMarketPool } from "../core/marketPool.js";

export function createMarketService({ source, clock }) {
  const cache = new Map();

  return {
    async getPool(theme = DEFAULT_PACK_THEME) {
      const now = clock();
      const cached = cache.get(theme);
      if (cached && now.getTime() - cached.at < POOL_CACHE_MS) return cached.pool;
      const events = await source.listEvents(theme);
      const pool = buildMarketPool(events.data ?? [], now);
      cache.set(theme, { at: now.getTime(), pool });
      return pool;
    },
    getFreshMarket: (marketId) => source.getMarket(marketId),
  };
}
