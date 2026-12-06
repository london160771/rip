export const FIXTURE_NOW = new Date("2026-12-06T12:00:00Z");
const ONE_DAY_SECONDS = 86_400;

export function market(overrides = {}) {
  return {
    provider: "polymarket",
    marketId: "M-1",
    status: "open",
    result: null,
    title: "Yes",
    openTime: 1_700_000_000,
    closeTime: FIXTURE_NOW.getTime() / 1000 + ONE_DAY_SECONDS,
    pricing: { buyYesPriceUsd: 500_000, sellYesPriceUsd: 490_000, buyNoPriceUsd: 510_000, sellNoPriceUsd: 500_000 },
    ...overrides,
  };
}

export function event(markets, overrides = {}) {
  return { eventId: "E-1", category: "crypto", metadata: { title: "Will it happen?" }, markets, ...overrides };
}

export const silentLogger = { error() {}, info() {}, warn() {} };
