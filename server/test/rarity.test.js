import { describe, expect, it } from "vitest";
import { RARITY, rarityFromYesPrice } from "../src/core/rarity.js";

describe("rarityFromYesPrice", () => {
  it.each([
    [1_000_000, RARITY.COMMON],
    [700_000, RARITY.COMMON],
    [699_999, RARITY.RARE],
    [300_000, RARITY.RARE],
    [299_999, RARITY.LEGENDARY],
    [0, RARITY.LEGENDARY],
  ])("price %i is %s", (price, rarity) => {
    expect(rarityFromYesPrice(price)).toBe(rarity);
  });

  it("rejects non-integer prices", () => {
    expect(() => rarityFromYesPrice(0.5)).toThrow(TypeError);
    expect(() => rarityFromYesPrice(-1)).toThrow(TypeError);
  });
});
