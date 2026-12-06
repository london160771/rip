import { POOL_CACHE_MS } from "../config.js";
import { buildMarketPool } from "../core/marketPool.js";

export function createMarketService({ source, clock }) {
  let cache = null;

  return {
    async getPool() {
      const now = clock();
      if (cache && now.getTime() - cache.at < POOL_CACHE_MS) return cache.pool;
      const events = await source.listEvents();
      const pool = buildMarketPool(events.data ?? [], now);
      cache = { at: now.getTime(), pool };
      return pool;
    },
    getFreshMarket: (marketId) => source.getMarket(marketId),
  };
}
