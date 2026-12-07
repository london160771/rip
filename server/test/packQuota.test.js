import { FREE_PACKS_PER_DAY } from "../src/config.js";
import { describe, expect, it } from "vitest";
import { packsLeftToday, utcDay } from "../src/core/packQuota.js";

const NOW = new Date("2026-12-06T23:59:59Z");

describe("pack quota", () => {
  it("uses the UTC day", () => {
    expect(utcDay(NOW)).toBe("2026-12-06");
    expect(utcDay(new Date("2026-12-07T00:00:00Z"))).toBe("2026-12-07");
  });

  it("counts packs left for today and resets on a new UTC day", () => {
    expect(packsLeftToday({ packDay: "2026-12-06", packsUsedToday: 2 }, NOW)).toBe(FREE_PACKS_PER_DAY - 2);
    expect(packsLeftToday({ packDay: "2026-12-06", packsUsedToday: FREE_PACKS_PER_DAY }, NOW)).toBe(0);
    expect(packsLeftToday({ packDay: "2026-12-05", packsUsedToday: 3 }, NOW)).toBe(FREE_PACKS_PER_DAY);
    expect(packsLeftToday({ packDay: "", packsUsedToday: 0 }, NOW)).toBe(FREE_PACKS_PER_DAY);
  });
});
