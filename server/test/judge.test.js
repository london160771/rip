import { describe, expect, it } from "vitest";
import { createHarness } from "./appHarness.js";

const SEED_42_MARKET_IDS = ["POLY-3215012", "KXTRUMPPARDONS-29JAN21-JKUS", "POLY-679030", "POLY-5203096", "KXINSURRECTION-29-28"];

describe("Judge Mode (FR-JDG-001)", () => {
  it("opens a practice pack with no wallet", async () => {
    const response = await createHarness().api().post("/v1/judge/pack").send({});
    expect(response.status).toBe(200);
    expect(response.body.sessionId).toEqual(expect.any(String));
    expect(response.body.pack).toMatchObject({ kind: "judge" });
    expect(response.body.pack.cards).toHaveLength(5);
  });

  it("seed 42 always gives the same pack in DEMO MODE (PRD §19)", async () => {
    const harness = createHarness();
    for (let run = 0; run < 2; run += 1) {
      const { body } = await harness.api().post("/v1/judge/pack").send({ seed: 42 });
      expect(body.pack.cards.map((card) => card.marketId)).toEqual(SEED_42_MARKET_IDS);
    }
  });

  it("ignores the seed in real mode", async () => {
    const harness = createHarness({ envSource: { JUPITER_API_KEY: "x" } });
    const { body } = await harness.api().post("/v1/judge/pack").send({ seed: 42 });
    expect(body.pack.seed).not.toBe(42);
  });

  it("keeps a card and shows the payout; blocks small bets", async () => {
    const harness = createHarness();
    const { sessionId, pack } = (await harness.api().post("/v1/judge/pack").send({ seed: 42 })).body;
    const small = await harness.api().post("/v1/judge/bets").send({ sessionId, cardIndex: 0, side: "yes", amountMicro: 3_000_000 });
    expect(small.body.code).toBe("bet_too_small");
    const kept = await harness.api().post("/v1/judge/bets").send({ sessionId, cardIndex: 0, side: "yes", amountMicro: 5_000_000 });
    expect(kept.body).toMatchObject({ state: "live", marketId: pack.cards[0].marketId });
    expect(kept.body.contractsMicro).toBe(Math.floor((5_000_000 * 1_000_000) / pack.cards[0].yesPriceMicro));
  });

  it("rejects an unknown session", async () => {
    const response = await createHarness().api().post("/v1/judge/bets").send({ sessionId: "00000000-0000-4000-8000-000000000000", cardIndex: 0, side: "yes", amountMicro: 5_000_000 });
    expect(response.body.code).toBe("not_found");
  });
});
