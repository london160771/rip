import { readFileSync } from "node:fs";
import { DEFAULT_PACK_THEME } from "../config.js";
import { AppError } from "../errors.js";

const DEFAULT_FIXTURE_URL = new URL("../../fixtures/markets.json", import.meta.url);
const THEMED_FIXTURE_URL = new URL("../../fixtures/markets-by-category.json", import.meta.url);
const EMPTY = { data: [] };

export function loadFixtureEvents(fixtureUrl = DEFAULT_FIXTURE_URL) {
  return JSON.parse(readFileSync(fixtureUrl, "utf8"));
}

export function createFixtureClient(fixture = loadFixtureEvents(), themed = loadFixtureEvents(THEMED_FIXTURE_URL)) {
  const markets = new Map();
  for (const source of [fixture, ...Object.values(themed)]) {
    for (const event of source.data) {
      for (const market of event.markets) markets.set(market.marketId, market);
    }
  }
  return {
    listEvents: async (theme = DEFAULT_PACK_THEME) => (theme === DEFAULT_PACK_THEME ? fixture : (themed[theme] ?? EMPTY)),
    getMarket: async (marketId) => {
      const market = markets.get(marketId);
      if (!market) throw new AppError("not_found", "Market not found.");
      return market;
    },
  };
}
