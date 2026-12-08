import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { profitMicro, rankLeaderboard, weekStart } from "../src/core/leaderboard.js";
import { rankRealLeaderboard, realProfitFromHistory } from "../src/core/realLeaderboard.js";
import { createJupiterFake } from "./jupiterFake.js";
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

describe("real leaderboard (FR-LB-002)", () => {
  it("counts only positions placed through Rip, after Jupiter fees", () => {
    const events = [
      { positionPubkey: "RIP1", eventType: "order_filled", isBuy: true, realizedPnl: "0" },
      { positionPubkey: "RIP1", eventType: "order_filled", isBuy: false, realizedPnl: "-310000" },
      { positionPubkey: "RIP2", eventType: "payout_claimed", realizedPnl: "4000000" },
      { positionPubkey: "OTHER", eventType: "payout_claimed", realizedPnl: "9000000" },
      { positionPubkey: "RIP3", eventType: "order_filled", isBuy: true, realizedPnl: "bad" },
    ];
    expect(realProfitFromHistory(events, ["RIP1", "RIP2", "RIP3"])).toEqual({ profitMicro: 3_690_000, settledBets: 2 });
  });

  it("ranks by profit and hides players under the settled minimum", () => {
    const entries = [
      { wallet: "A", profitMicro: 1, settledBets: 0 },
      { wallet: "B", profitMicro: -5, settledBets: 2 },
      { wallet: "C", profitMicro: 7, settledBets: 1 },
    ];
    expect(rankRealLeaderboard(entries, { size: 20, minSettled: 1 })).toEqual([
      { rank: 1, wallet: "C", profitMicro: 7, settledBets: 1 },
      { rank: 2, wallet: "B", profitMicro: -5, settledBets: 2 },
    ]);
  });

  it("shows only opted-in players, with profit from their Rip bets", async () => {
    const marketSource = overridableMarketSource();
    const jupiter = createJupiterFake(marketSource);
    const harness = createHarness({ envSource: { JUPITER_API_KEY: "test" }, marketSource, jupiter, usdcBalanceMicro: async () => 100_000_000 });
    const { token, wallet } = await signIn(harness);
    jupiter.owner = wallet.address;
    const open = (kind) => harness.api().post("/v1/packs/open").set(bearer(token)).send({ kind });
    await open("practice");
    const pack = (await open("real")).body;
    await harness
      .api()
      .post("/v1/bets/build")
      .set(bearer(token))
      .set("x-forwarded-for", "41.58.0.1")
      .send({ packId: pack.id, cardIndex: 0, side: "yes", amountMicro: 5_000_000 });
    const real = () => harness.api().get("/v1/leaderboard?board=real");
    expect((await real()).body.entries).toEqual([]);
    const optIn = await harness.api().post("/v1/me/leaderboard").set(bearer(token)).send({ show: true });
    expect(optIn.body.showOnLeaderboard).toBe(true);
    expect((await real()).body.entries).toEqual([{ rank: 1, wallet: wallet.address, profitMicro: -310_000, settledBets: 1 }]);
  });
});

describe("real leaderboard on the live history recording (2026-12-08)", () => {
  it("counts the first live bet and cash-out as one settled bet at -$0.40", () => {
    const live = JSON.parse(readFileSync(new URL("../fixtures/jupiter/history-live-2026-12-08.json", import.meta.url), "utf8"));
    expect(realProfitFromHistory(live.data, new Set([live.data[0].positionPubkey]))).toEqual({ profitMicro: -400_179, settledBets: 1 });
  });
});
