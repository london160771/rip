import { FREE_PACKS_PER_DAY, PACK_THEMES } from "../src/config.js";
import { describe, expect, it } from "vitest";
import { bearer, createHarness, signIn } from "./appHarness.js";

async function open(harness, token, kind) {
  return harness.api().post("/v1/packs/open").set(bearer(token)).send({ kind });
}

async function signedInAfterPractice() {
  const harness = createHarness();
  const session = await signIn(harness);
  await open(harness, session.token, "practice");
  return { harness, ...session };
}

describe("POST /v1/packs/open", () => {
  it("makes the first pack ever a practice pack (FR-PRAC-001)", async () => {
    const harness = createHarness();
    const { token } = await signIn(harness);
    const response = await open(harness, token, "real");
    expect(response.status).toBe(200);
    expect(response.body.kind).toBe("practice");
    const me = await harness.api().get("/v1/me").set(bearer(token));
    expect(me.body).toMatchObject({ practiceDone: true, packsLeftToday: FREE_PACKS_PER_DAY });
  });

  it("gives 5 different open markets with rarity (FR-PACK-002)", async () => {
    const { harness, token } = await signedInAfterPractice();
    const { body } = await open(harness, token, "real");
    expect(body.kind).toBe("real");
    expect(body.cards).toHaveLength(5);
    expect(new Set(body.cards.map((card) => card.marketId)).size).toBe(5);
    for (const card of body.cards) {
      expect(card).toMatchObject({ state: "revealed", status: "open" });
      expect(["common", "rare", "legendary"]).toContain(card.rarity);
      expect(new Date(card.closeTime).getTime() - harness.clock.now.getTime()).toBeGreaterThan(3_600_000);
    }
  });

  it("safety lab #2: the 11th free pack in a UTC day is blocked and packs used stays 10", async () => {
    const { harness, token, wallet } = await signedInAfterPractice();
    for (let i = 0; i < FREE_PACKS_PER_DAY; i += 1) expect((await open(harness, token, "real")).status).toBe(200);
    const extra = await open(harness, token, "real");
    expect(extra.status).toBe(429);
    expect(extra.body).toMatchObject({ code: "pack_limit_reached", retryable: false });
    expect((await harness.store.users.get(wallet.address)).packsUsedToday).toBe(FREE_PACKS_PER_DAY);
    expect((await open(harness, token, "practice")).status).toBe(200);
  });

  it("safety lab #2b: two parallel requests for the last free pack — exactly one wins", async () => {
    const { harness, token, wallet } = await signedInAfterPractice();
    for (let i = 0; i < FREE_PACKS_PER_DAY - 1; i += 1) await open(harness, token, "real");
    const results = await Promise.all([open(harness, token, "real"), open(harness, token, "real")]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 429]);
    expect((await harness.store.users.get(wallet.address)).packsUsedToday).toBe(FREE_PACKS_PER_DAY);
  });

  it("resets at 00:00 UTC", async () => {
    const { harness, token } = await signedInAfterPractice();
    for (let i = 0; i < FREE_PACKS_PER_DAY; i += 1) await open(harness, token, "real");
    harness.clock.now = new Date("2026-12-07T00:00:00Z");
    expect((await open(harness, token, "real")).status).toBe(200);
  });

  it("answers pool_empty when there are not enough markets", async () => {
    const empty = { listEvents: async () => ({ data: [] }), getMarket: async () => null };
    const harness = createHarness({ marketSource: empty });
    const { token } = await signIn(harness);
    const response = await open(harness, token, "practice");
    expect(response.body.code).toBe("pool_empty");
  });

  it("needs a wallet", async () => {
    expect((await createHarness().api().post("/v1/packs/open").send({ kind: "real" })).body.code).toBe("auth_required");
  });
});

describe("POST /v1/packs/:id/cards/:i/burn", () => {
  it("burns a revealed card once", async () => {
    const harness = createHarness();
    const { token } = await signIn(harness);
    const pack = (await open(harness, token, "practice")).body;
    const burned = await harness.api().post(`/v1/packs/${pack.id}/cards/2/burn`).set(bearer(token));
    expect(burned.body.state).toBe("burned");
    expect(burned.body.history[0]).toMatchObject({ from: "revealed", to: "burned" });
    const again = await harness.api().post(`/v1/packs/${pack.id}/cards/2/burn`).set(bearer(token));
    expect(again.body.code).toBe("illegal_transition");
  });

  it("hides another wallet's pack", async () => {
    const harness = createHarness();
    const owner = await signIn(harness);
    const other = await signIn(harness);
    const pack = (await open(harness, owner.token, "practice")).body;
    const response = await harness.api().post(`/v1/packs/${pack.id}/cards/0/burn`).set(bearer(other.token));
    expect(response.body.code).toBe("not_found");
  });
});

describe("pack themes (FR-PACK-007)", () => {
  it("opens a sports pack with only sports cards, and refuses an unknown theme", async () => {
    const { harness, token } = await signedInAfterPractice();
    const sports = await harness.api().post("/v1/packs/open").set(bearer(token)).send({ kind: "real", theme: "sports" });
    expect(sports.status).toBe(200);
    expect(sports.body.theme).toBe("sports");
    expect(sports.body.cards.every((card) => card.category === "sports")).toBe(true);
    const unknown = await harness.api().post("/v1/packs/open").set(bearer(token)).send({ kind: "real", theme: "weather" });
    expect(unknown.body.code).toBe("invalid_request");
  });

  it("gives every theme a full pack in Judge Mode", async () => {
    const harness = createHarness();
    for (const theme of PACK_THEMES) {
      const { body } = await harness.api().post("/v1/judge/pack").send({ theme });
      expect(body.pack.cards).toHaveLength(5);
      if (theme !== "mixed") expect(body.pack.cards.every((card) => card.category === theme)).toBe(true);
    }
  });
});
