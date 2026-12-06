import { describe, expect, it } from "vitest";
import { buildMarketPool } from "../src/core/marketPool.js";
import { pickPack } from "../src/core/packPicker.js";
import { loadFixtureEvents } from "../src/jupiter/fixtureClient.js";
import { FIXTURE_NOW } from "./helpers.js";

const SEED_42_MARKET_IDS = ["POLY-3215012", "KXTRUMPPARDONS-29JAN21-JKUS", "POLY-679030", "POLY-5203096", "KXINSURRECTION-29-28"];

function card(marketId, rarity, eventId = marketId) {
  return { marketId, rarity, eventId };
}

const fixturePool = buildMarketPool(loadFixtureEvents().data, FIXTURE_NOW);

describe("pickPack", () => {
  it("returns null when the pool is too small", () => {
    expect(pickPack([card("A", "rare")], 1)).toBeNull();
  });

  it("never repeats a market in a pack", () => {
    for (let seed = 0; seed < 200; seed += 1) {
      const ids = pickPack(fixturePool, seed).map((picked) => picked.marketId);
      expect(new Set(ids).size).toBe(5);
    }
  });

  it("includes a Rare or Legendary whenever the pool has one", () => {
    const pool = [...Array.from({ length: 10 }, (_, i) => card(`C${i}`, "common")), card("L", "legendary")];
    for (let seed = 0; seed < 200; seed += 1) {
      expect(pickPack(pool, seed).some((picked) => picked.rarity !== "common")).toBe(true);
    }
  });

  it("prefers markets from different events", () => {
    const pool = ["A", "B", "C", "D", "E"].flatMap((eventId) => [card(`${eventId}1`, "rare", eventId), card(`${eventId}2`, "rare", eventId)]);
    const events = pickPack(pool, 7).map((picked) => picked.eventId);
    expect(new Set(events).size).toBe(5);
  });

  it("seed 42 on the fixtures always gives the same pack (PRD §19)", () => {
    const pack = pickPack(fixturePool, 42);
    expect(pack.map((picked) => picked.marketId)).toEqual(SEED_42_MARKET_IDS);
    expect(pack.some((picked) => picked.rarity !== "common")).toBe(true);
  });
});
