import { describe, expect, it } from "vitest";
import { CARD_STATE, canTransition, transition } from "../src/core/cardState.js";

const AT = new Date("2026-12-06T12:00:00Z");
const LEGAL = [
  ["revealed", "burned"],
  ["revealed", "kept_practice"],
  ["revealed", "bet_pending"],
  ["bet_pending", "live"],
  ["bet_pending", "bet_failed"],
  ["live", "cashed_out"],
  ["live", "won"],
  ["live", "lost"],
  ["won", "claimed"],
  ["won", "paid_out"],
];

describe("card state machine", () => {
  it.each(LEGAL)("allows %s → %s and logs it", (from, to) => {
    const next = transition({ state: from }, to, AT);
    expect(next.state).toBe(to);
    expect(next.history).toEqual([{ from, to, at: AT.toISOString() }]);
  });

  it("rejects every other transition", () => {
    const states = Object.values(CARD_STATE);
    const legal = new Set(LEGAL.map(([from, to]) => `${from}>${to}`));
    for (const from of states) {
      for (const to of states) {
        if (legal.has(`${from}>${to}`)) continue;
        expect(canTransition(from, to)).toBe(false);
        expect(() => transition({ state: from }, to, AT)).toThrow(expect.objectContaining({ code: "illegal_transition" }));
      }
    }
  });
});
