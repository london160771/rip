import { readFileSync } from "node:fs";
import { AppError } from "../errors.js";

const DEFAULT_FIXTURE_URL = new URL("../../fixtures/markets.json", import.meta.url);

export function loadFixtureEvents(fixtureUrl = DEFAULT_FIXTURE_URL) {
  return JSON.parse(readFileSync(fixtureUrl, "utf8"));
}

export function createFixtureClient(fixture = loadFixtureEvents()) {
  const markets = new Map();
  for (const event of fixture.data) {
    for (const market of event.markets) markets.set(market.marketId, market);
  }
  return {
    listEvents: async () => fixture,
    getMarket: async (marketId) => {
      const market = markets.get(marketId);
      if (!market) throw new AppError("not_found", "Market not found.");
      return market;
    },
  };
}
