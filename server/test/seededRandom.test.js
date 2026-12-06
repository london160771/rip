import { describe, expect, it } from "vitest";
import { createSeededRandom } from "../src/core/seededRandom.js";

describe("createSeededRandom", () => {
  it("repeats the same sequence for the same seed", () => {
    const first = createSeededRandom(42);
    const second = createSeededRandom(42);
    const a = Array.from({ length: 5 }, first);
    expect(Array.from({ length: 5 }, second)).toEqual(a);
    expect(a.every((value) => value >= 0 && value < 1)).toBe(true);
  });

  it("differs for different seeds", () => {
    expect(createSeededRandom(1)()).not.toBe(createSeededRandom(2)());
  });
});
