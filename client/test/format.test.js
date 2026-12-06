import { describe, expect, it } from "vitest";
import { formatUsd } from "../src/format.js";

describe("formatUsd", () => {
  it("formats micro-units as dollars and cents, rounding down", () => {
    expect(formatUsd(100_000_000)).toBe("$100.00");
    expect(formatUsd(21_739_130)).toBe("$21.73");
    expect(formatUsd(5_000_000_000)).toBe("$5,000.00");
    expect(formatUsd(0)).toBe("$0.00");
  });
});
