import { describe, expect, it } from "vitest";
import { formatSignedUsd } from "../src/format.js";
import { rarityCounts, shareText, xShareUrl } from "../src/share/shareText.js";

const cards = [{ rarity: "legendary" }, { rarity: "common" }, { rarity: "legendary" }, { rarity: "rare" }, { rarity: "common" }];

describe("share a pull (FR-SHARE-001)", () => {
  it("counts rarities, rarest first", () => {
    expect(rarityCounts(cards)).toEqual([
      { rarity: "legendary", count: 2 },
      { rarity: "rare", count: 1 },
      { rarity: "common", count: 2 },
    ]);
  });

  it("writes the post text and X link", () => {
    expect(shareText(cards)).toBe("I just ripped a pack on Rip: 2 Legendary, 1 Rare, 2 Common. Real prediction markets, five at a time.");
    const url = new URL(xShareUrl(cards, "https://rip.example/judge"));
    expect(url.origin + url.pathname).toBe("https://x.com/intent/post");
    expect(url.searchParams.get("url")).toBe("https://rip.example/judge");
  });
});

describe("formatSignedUsd", () => {
  it("shows a sign", () => {
    expect(formatSignedUsd(1_500_000)).toBe("+$1.50");
    expect(formatSignedUsd(-5_000_000)).toBe("−$5.00");
  });
});
