import { describe, expect, it } from "vitest";
import {
  assertMicro,
  chancePercent,
  contractsForAmount,
  payoutIfWinMicro,
  usdToMicro,
  valueOfContractsMicro,
} from "../src/core/money.js";

describe("money math", () => {
  it("converts USD text to micro-units without floats", () => {
    expect(usdToMicro("5")).toBe(5_000_000);
    expect(usdToMicro("4.99")).toBe(4_990_000);
    expect(usdToMicro("0.000001")).toBe(1);
    expect(() => usdToMicro("1.0000001")).toThrow(TypeError);
    expect(() => usdToMicro("-1")).toThrow(TypeError);
  });

  it("gives the PRD §3 payout example: $5 on YES at 0.23 pays about $21.73", () => {
    expect(payoutIfWinMicro(5_000_000, 230_000)).toBe(21_739_130);
  });

  it("floors contracts so the payout is never overstated", () => {
    expect(contractsForAmount(5_000_000, 300_000)).toBe(16_666_666);
    expect(() => contractsForAmount(5_000_000, 0)).toThrow(RangeError);
  });

  it("values contracts at a sell price", () => {
    expect(valueOfContractsMicro(16_666_666, 450_000)).toBe(7_499_999);
  });

  it("rounds chance to a whole percent", () => {
    expect(chancePercent(230_000)).toBe(23);
    expect(chancePercent(542_000)).toBe(54);
  });

  it("rejects floats and unsafe values", () => {
    expect(() => assertMicro(1.5)).toThrow(TypeError);
    expect(() => assertMicro(Number.MAX_SAFE_INTEGER + 1)).toThrow(TypeError);
  });
});
