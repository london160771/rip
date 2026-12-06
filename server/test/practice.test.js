import { describe, expect, it } from "vitest";
import { bearer, createHarness, overridableMarketSource, signIn } from "./appHarness.js";

async function practicePack() {
  const marketSource = overridableMarketSource();
  const harness = createHarness({ marketSource });
  const session = await signIn(harness);
  const pack = (await harness.api().post("/v1/packs/open").set(bearer(session.token)).send({ kind: "practice" })).body;
  const bet = (body) => harness.api().post("/v1/practice/bets").set(bearer(session.token)).send({ packId: pack.id, cardIndex: 0, side: "yes", ...body });
  return { harness, marketSource, pack, bet, ...session };
}

const NOW_SECONDS = Date.parse("2026-12-06T12:00:00Z") / 1000;

describe("practice bets (FR-PRAC-001/002)", () => {
  it("keeps a card with fake money at the live buy price", async () => {
    const { harness, pack, bet, token } = await practicePack();
    const response = await bet({ amountMicro: 10_000_000 });
    expect(response.status).toBe(200);
    const card = pack.cards[0];
    expect(response.body).toMatchObject({ state: "live", side: "yes", amountMicro: 10_000_000, entryPriceMicro: card.yesPriceMicro, marketId: card.marketId });
    expect(response.body.contractsMicro).toBe(Math.floor((10_000_000 * 1_000_000) / card.yesPriceMicro));
    expect(response.body.valueMicro).toEqual(expect.any(Number));
    const me = await harness.api().get("/v1/me").set(bearer(token));
    expect(me.body.practiceBalanceMicro).toBe(90_000_000);
  });

  it("safety lab #3: $4.99 is bet_too_small; $50.01 is bet_too_large", async () => {
    const { bet } = await practicePack();
    expect((await bet({ amountMicro: 4_990_000 })).body.code).toBe("bet_too_small");
    expect((await bet({ amountMicro: 50_010_000 })).body.code).toBe("bet_too_large");
    expect((await bet({ amountMicro: 5_000_000 })).status).toBe(200);
  });

  it("safety lab #4: a closed market or one closing in under 1 hour is market_closed", async () => {
    const { bet, marketSource, pack } = await practicePack();
    marketSource.override(pack.cards[0].marketId, { closeTime: NOW_SECONDS + 1800 });
    expect((await bet({ amountMicro: 5_000_000 })).body.code).toBe("market_closed");
    marketSource.override(pack.cards[0].marketId, { status: "closed" });
    expect((await bet({ amountMicro: 5_000_000 })).body.code).toBe("market_closed");
  });

  it("can't keep the same card twice or keep a burned card", async () => {
    const { harness, bet, pack, token } = await practicePack();
    await bet({ amountMicro: 5_000_000 });
    expect((await bet({ amountMicro: 5_000_000 })).body.code).toBe("illegal_transition");
    await harness.api().post(`/v1/packs/${pack.id}/cards/1/burn`).set(bearer(token));
    expect((await bet({ cardIndex: 1, amountMicro: 5_000_000 })).body.code).toBe("illegal_transition");
  });

  it("stops at the practice balance", async () => {
    const { harness, token } = await practicePack();
    for (let i = 0; i < 2; i += 1) {
      const pack = (await harness.api().post("/v1/packs/open").set(bearer(token)).send({ kind: "practice" })).body;
      for (let card = 0; card < 5; card += 1) {
        await harness.api().post("/v1/practice/bets").set(bearer(token)).send({ packId: pack.id, cardIndex: card, side: "no", amountMicro: 10_000_000 });
      }
    }
    const pack = (await harness.api().post("/v1/packs/open").set(bearer(token)).send({ kind: "practice" })).body;
    const response = await harness.api().post("/v1/practice/bets").set(bearer(token)).send({ packId: pack.id, cardIndex: 0, side: "no", amountMicro: 5_000_000 });
    expect(response.body).toMatchObject({ code: "insufficient_usdc", message: "Not enough practice money." });
    expect((await harness.api().get("/v1/me").set(bearer(token))).body.practiceBalanceMicro).toBe(0);
  });

  it("cashes out at the live sell price once", async () => {
    const { harness, bet, marketSource, pack, token } = await practicePack();
    const placed = (await bet({ amountMicro: 10_000_000 })).body;
    marketSource.override(pack.cards[0].marketId, { pricing: { buyYesPriceUsd: 900_000, sellYesPriceUsd: 890_000, buyNoPriceUsd: 110_000, sellNoPriceUsd: 100_000 } });
    const cashed = await harness.api().post(`/v1/practice/bets/${placed.id}/cashout`).set(bearer(token));
    const expected = Math.floor((placed.contractsMicro * 890_000) / 1_000_000);
    expect(cashed.body).toMatchObject({ state: "cashed_out", cashoutMicro: expected });
    expect((await harness.api().get("/v1/me").set(bearer(token))).body.practiceBalanceMicro).toBe(90_000_000 + expected);
    expect((await harness.api().post(`/v1/practice/bets/${placed.id}/cashout`).set(bearer(token))).body.code).toBe("illegal_transition");
  });

  it("safety lab #6 (practice): another wallet can't cash out my card", async () => {
    const { harness, bet } = await practicePack();
    const placed = (await bet({ amountMicro: 5_000_000 })).body;
    const other = await signIn(harness);
    const response = await harness.api().post(`/v1/practice/bets/${placed.id}/cashout`).set(bearer(other.token));
    expect(response.body.code).toBe("not_found");
  });

  it("tracks value with live prices and settles WON/LOST from the market result", async () => {
    const { harness, marketSource, pack, token } = await practicePack();
    const send = (cardIndex, side) => harness.api().post("/v1/practice/bets").set(bearer(token)).send({ packId: pack.id, cardIndex, side, amountMicro: 5_000_000 });
    const yesBet = (await send(0, "yes")).body;
    const noBet = (await send(1, "no")).body;
    marketSource.override(pack.cards[0].marketId, { pricing: { buyYesPriceUsd: 600_000, sellYesPriceUsd: 590_000, buyNoPriceUsd: 410_000, sellNoPriceUsd: 400_000 } });
    let collection = (await harness.api().get("/v1/collection").set(bearer(token))).body.practice;
    expect(collection.find((b) => b.id === yesBet.id).valueMicro).toBe(Math.floor((yesBet.contractsMicro * 590_000) / 1_000_000));
    marketSource.override(pack.cards[0].marketId, { status: "closed", result: "yes" });
    marketSource.override(pack.cards[1].marketId, { status: "closed", result: "yes" });
    collection = (await harness.api().get("/v1/collection").set(bearer(token))).body.practice;
    expect(collection.find((b) => b.id === yesBet.id)).toMatchObject({ state: "won" });
    expect(collection.find((b) => b.id === noBet.id)).toMatchObject({ state: "lost" });
    const balance = (await harness.api().get("/v1/me").set(bearer(token))).body.practiceBalanceMicro;
    expect(balance).toBe(90_000_000 + yesBet.contractsMicro);
    await harness.api().get("/v1/collection").set(bearer(token));
    expect((await harness.api().get("/v1/me").set(bearer(token))).body.practiceBalanceMicro).toBe(balance);
  });

  it("refuses practice bets on a real pack", async () => {
    const { harness, token } = await practicePack();
    const real = (await harness.api().post("/v1/packs/open").set(bearer(token)).send({ kind: "real" })).body;
    const response = await harness.api().post("/v1/practice/bets").set(bearer(token)).send({ packId: real.id, cardIndex: 0, side: "yes", amountMicro: 5_000_000 });
    expect(response.body.code).toBe("invalid_request");
  });
});
