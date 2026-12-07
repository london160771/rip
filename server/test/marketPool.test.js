import { describe, expect, it } from "vitest";
import { buildMarketPool, isBettable } from "../src/core/marketPool.js";
import { toMarketCard } from "../src/core/marketCard.js";
import { FIXTURE_NOW, event, market } from "./helpers.js";

const NOW_SECONDS = FIXTURE_NOW.getTime() / 1000;

describe("market pool", () => {
  it("keeps only open markets closing more than 1 hour from now (INV-8)", () => {
    expect(isBettable(market(), FIXTURE_NOW)).toBe(true);
    expect(isBettable(market({ status: "closed" }), FIXTURE_NOW)).toBe(false);
    expect(isBettable(market({ closeTime: NOW_SECONDS + 3600 }), FIXTURE_NOW)).toBe(false);
    expect(isBettable(market({ closeTime: NOW_SECONDS + 3601 }), FIXTURE_NOW)).toBe(true);
    expect(isBettable(market({ pricing: null }), FIXTURE_NOW)).toBe(false);
    expect(isBettable(market({ pricing: { buyYesPriceUsd: "5", buyNoPriceUsd: 1 } }), FIXTURE_NOW)).toBe(false);
  });

  it("drops near-certain markets and sorts by market id", () => {
    const pool = buildMarketPool(
      [event([market({ marketId: "B" }), market({ marketId: "A" }), market({ marketId: "C", pricing: { buyYesPriceUsd: 990_000, buyNoPriceUsd: 11_000 } })])],
      FIXTURE_NOW,
    );
    expect(pool.map((card) => card.marketId)).toEqual(["A", "B"]);
  });

  it("drops markets where one side has no seller (live: NO price 0)", () => {
    const pool = buildMarketPool(
      [event([market({ marketId: "A" }), market({ marketId: "D", pricing: { buyYesPriceUsd: 400_000, buyNoPriceUsd: 0 } }), market({ marketId: "E", pricing: { buyYesPriceUsd: 69_000, buyNoPriceUsd: 1_000_000 } })])],
      FIXTURE_NOW,
    );
    expect(pool.map((card) => card.marketId)).toEqual(["A"]);
  });
});

describe("toMarketCard", () => {
  it("joins event and market titles and adds plain-English numbers", () => {
    const card = toMarketCard(
      event([market(), market({ marketId: "M-2" })], { metadata: { title: "BTC in 2026?" } }),
      market({ title: "↑ 100,000", pricing: { buyYesPriceUsd: 230_000, buyNoPriceUsd: 780_000 } }),
    );
    expect(card).toMatchObject({
      title: "BTC in 2026? — ↑ 100,000",
      rarity: "legendary",
      chanceYesPercent: 23,
      payoutYesMicro: 21_739_130,
      payoutNoMicro: 6_410_256,
      provider: "polymarket",
    });
  });

  it("uses the event title alone for single-market events", () => {
    expect(toMarketCard(event([market()]), market()).title).toBe("Will it happen?");
  });
});
