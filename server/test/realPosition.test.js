import { describe, expect, it } from "vitest";
import { microFromString, orderStatusFrom, toRealCard } from "../src/core/realPosition.js";

describe("real position mapping", () => {
  it("parses micro-USD strings safely", () => {
    expect(microFromString("5000000")).toBe(5_000_000);
    expect(microFromString(null)).toBeNull();
    expect(microFromString("1.5")).toBeNull();
    expect(microFromString("99999999999999999999")).toBeNull();
  });

  it.each([
    [{ claimed: true }, "claimed"],
    [{ claimable: true }, "won"],
    [{ marketMetadata: { result: "no" } }, "lost"],
    [{ marketMetadata: { result: "yes" } }, "paid_out"],
    [{ marketMetadata: { result: null } }, "live"],
  ])("maps %o to %s for a YES position", (fields, state) => {
    expect(toRealCard({ isYes: true, ...fields }).state).toBe(state);
  });

  it("only treats 'filled' as filled", () => {
    expect(orderStatusFrom("filled")).toBe("filled");
    expect(orderStatusFrom("failed")).toBe("failed");
    for (const other of ["created", "partiallyfilled", "pending", "", undefined, null]) expect(orderStatusFrom(other)).toBe("pending");
  });
});
