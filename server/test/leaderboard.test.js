import { describe, expect, it } from "vitest";
import { profitMicro, rankLeaderboard, weekStart } from "../src/core/leaderboard.js";
import { bearer, createHarness, overridableMarketSource, signIn } from "./appHarness.js";

describe("weekly leaderboard (FR-LB-001)", () => {
  it("starts the week on Monday 00:00 UTC", () => {
    expect(weekStart(new Date("2026-12-06T12:00:00Z")).toISOString()).toBe("2026-11-30T00:00:00.000Z");
    expect(weekStart(new Date("2026-12-07T00:00:00Z")).toISOString()).toBe("2026-12-07T00:00:00.000Z");
    expect(weekStart(new Date("2026-12-09T23:59:59Z")).toISOString()).toBe("2026-12-07T00:00:00.000Z");
  });

  it("counts profit only on settled bets", () => {
    expect(profitMicro({ state: "cashed_out", cashoutMicro: 7_000_000, amountMicro: 5_000_000 })).toBe(2_000_000);
    expect(profitMicro({ state: "won", contractsMicro: 20_000_000, amountMicro: 5_000_000 })).toBe(15_000_000);
    expect(profitMicro({ state: "lost", amountMicro: 5_000_000 })).toBe(-5_000_000);
    expect(profitMicro({ state: "live", amountMicro: 5_000_000 })).toBeNull();
  });

  it("ranks wallets by total profit and leaves out Judge Mode", () => {
    const bets = [
      { owner: "A", state: "lost", amountMicro: 5_000_000 },
      { owner: "B", state: "won", contractsMicro: 9_000_000, amountMicro: 5_000_000 },
      { owner: "B", state: "lost", amountMicro: 5_000_000 },
      { owner: "C", state: "cashed_out", cashoutMicro: 6_000_000, amountMicro: 5_000_000 },
      { owner: "judge:x", state: "won", contractsMicro: 90_000_000, amountMicro: 5_000_000 },
    ];
    expect(rankLeaderboard(bets, 10)).toEqual([
      { rank: 1, wallet: "C", profitMicro: 1_000_000, settledBets: 1 },
      { rank: 2, wallet: "B", profitMicro: -1_000_000, settledBets: 2 },
      { rank: 3, wallet: "A", profitMicro: -5_000_000, settledBets: 1 },
    ]);
  });

  it("GET /v1/leaderboard shows this week's cashed-out practice profit, no wallet needed", async () => {
    const marketSource = overridableMarketSource();
    const harness = createHarness({ marketSource });
    const { token, wallet } = await signIn(harness);
    const pack = (await harness.api().post("/v1/packs/open").set(bearer(token)).send({ kind: "practice" })).body;
    const bet = (await harness.api().post("/v1/practice/bets").set(bearer(token)).send({ packId: pack.id, cardIndex: 0, side: "yes", amountMicro: 10_000_000 })).body;
    const cashed = (await harness.api().post(`/v1/practice/bets/${bet.id}/cashout`).set(bearer(token))).body;
    const { body } = await harness.api().get("/v1/leaderboard");
    expect(body.weekStart).toBe("2026-11-30T00:00:00.000Z");
    expect(body.entries).toEqual([{ rank: 1, wallet: wallet.address, profitMicro: cashed.cashoutMicro - 10_000_000, settledBets: 1 }]);
  });
});
