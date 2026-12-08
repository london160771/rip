import { describe, expect, it } from "vitest";
import { USDC_MINT } from "../src/config.js";
import { bearer, createHarness, overridableMarketSource, signIn } from "./appHarness.js";
import { createJupiterFake, recordedFailure, upstreamFailure } from "./jupiterFake.js";
import { signedTransactionFor } from "./signedTransaction.js";

const NIGERIA_IP = "41.58.0.1";
const US_IP = "8.8.8.8";
const KR_IP = "211.234.0.1";
const AU_IP = "1.128.0.1";
const ORDER = "4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T";
const SIGNATURE = "5".repeat(88);
const REAL_ENV = { JUPITER_API_KEY: "test" };

async function realSetup({ balance = 100_000_000 } = {}) {
  const marketSource = overridableMarketSource();
  const jupiter = createJupiterFake(marketSource);
  const harness = createHarness({ envSource: REAL_ENV, marketSource, jupiter, usdcBalanceMicro: async () => balance });
  const session = await signIn(harness);
  jupiter.owner = session.wallet.address;
  const open = (kind) => harness.api().post("/v1/packs/open").set(bearer(session.token)).send({ kind });
  await open("practice");
  const pack = (await open("real")).body;
  const build = (body, ip = NIGERIA_IP) =>
    harness
      .api()
      .post("/v1/bets/build")
      .set(bearer(session.token))
      .set("x-forwarded-for", ip)
      .send({ packId: pack.id, cardIndex: 0, side: "yes", amountMicro: 5_000_000, ...body });
  return { harness, jupiter, marketSource, pack, build, ...session };
}

function call(harness, method, path, token, ip = NIGERIA_IP) {
  return harness.api()[method](path).set(bearer(token)).set("x-forwarded-for", ip);
}

describe("POST /v1/bets/build (FR-BET-001)", () => {
  it("builds an unsigned USDC order for the user's wallet and marks the card pending", async () => {
    const { harness, jupiter, pack, build, wallet } = await realSetup();
    const response = await build({});
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ orderPubkey: ORDER, txMeta: { blockhash: expect.any(String), lastValidBlockHeight: expect.any(Number) } });
    expect(response.body.transaction).toEqual(expect.any(String));
    const order = jupiter.calls.find((c) => c.name === "createOrder").args[0];
    expect(order).toEqual({ ownerPubkey: wallet.address, marketId: pack.cards[0].marketId, isYes: true, isBuy: true, depositAmount: "5000000", depositMint: USDC_MINT });
    expect((await harness.store.packs.get(pack.id)).cards[0].state).toBe("bet_pending");
  });

  it("is off in DEMO MODE", async () => {
    const harness = createHarness();
    const { token } = await signIn(harness);
    const response = await harness.api().post("/v1/bets/build").set(bearer(token)).send({ packId: "00000000-0000-4000-8000-000000000000", cardIndex: 0, side: "yes", amountMicro: 5_000_000 });
    expect(response.body.code).toBe("real_disabled");
  });

  it.each([
    ["US", US_IP],
    ["KR", KR_IP],
    ["AU", AU_IP],
  ])("safety lab #5: a %s IP gets region_blocked and nothing is built", async (_country, ip) => {
    const { jupiter, build } = await realSetup();
    const response = await build({}, ip);
    expect(response.status).toBe(451);
    expect(response.body.code).toBe("region_blocked");
    expect(jupiter.calls).toHaveLength(0);
  });

  it("checks amount limits (FR-BET-003)", async () => {
    const { build } = await realSetup();
    expect((await build({ amountMicro: 4_990_000 })).body.code).toBe("bet_too_small");
    expect((await build({ amountMicro: 50_010_000 })).body.code).toBe("bet_too_large");
  });

  it("re-fetches the market and refuses one closing within an hour (INV-8)", async () => {
    const { build, marketSource, pack, jupiter } = await realSetup();
    marketSource.override(pack.cards[0].marketId, { closeTime: Date.parse("2026-12-06T12:30:00Z") / 1000 });
    expect((await build({})).body.code).toBe("market_closed");
    expect(jupiter.calls.some((c) => c.name === "createOrder")).toBe(false);
  });

  it("checks the USDC balance first (FR-BET-004)", async () => {
    const { build, jupiter } = await realSetup({ balance: 4_999_999 });
    expect((await build({})).body.code).toBe("insufficient_usdc");
    expect(jupiter.calls).toHaveLength(0);
  });

  it("maps Jupiter's own rejections", async () => {
    const { build, jupiter } = await realSetup();
    jupiter.behaviour.createOrder = () => {
      throw recordedFailure("error-unsupported-region");
    };
    expect((await build({})).body.code).toBe("region_blocked");
    jupiter.behaviour.createOrder = () => {
      throw upstreamFailure(500, null, "boom");
    };
    expect((await build({ cardIndex: 1 })).body.code).toBe("upstream_unavailable");
  });

  it("refuses a second bet on the same card while the first order is on Jupiter", async () => {
    const { build } = await realSetup();
    await build({});
    expect((await build({})).body.code).toBe("illegal_transition");
  });

  it("lets the user retry a card whose order was never signed or sent", async () => {
    const { harness, jupiter, pack, build } = await realSetup();
    await build({});
    jupiter.behaviour.getOrderStatus = () => {
      throw recordedFailure("error-order-history-not-found");
    };
    const retry = await build({ side: "no" });
    expect(retry.status).toBe(200);
    expect((await harness.store.packs.get(pack.id)).cards[0].state).toBe("bet_pending");
    expect((await harness.store.realBets.latestForCard(pack.id, 0)).side).toBe("no");
  });

  it("never rebuilds a card whose order was sent", async () => {
    const { harness, jupiter, token, build } = await realSetup();
    await build({});
    await call(harness, "post", `/v1/bets/${ORDER}/submitted`, token).send({ txSignature: SIGNATURE });
    jupiter.behaviour.getOrderStatus = () => {
      throw recordedFailure("error-order-history-not-found");
    };
    expect((await build({})).body.code).toBe("illegal_transition");
  });

  it("fails closed when Jupiter can't say whether the first order exists", async () => {
    const { jupiter, build } = await realSetup();
    await build({});
    jupiter.behaviour.getOrderStatus = () => {
      throw upstreamFailure();
    };
    expect((await build({})).body.code).toBe("upstream_unavailable");
  });
});

describe("POST /v1/bets/relay (Jupiter /execute)", () => {
  it("forwards a transaction signed by the user's wallet to Jupiter", async () => {
    const { harness, jupiter, token, wallet } = await realSetup();
    const signedTransaction = signedTransactionFor(wallet.address);
    const response = await call(harness, "post", "/v1/bets/relay", token).send({ signedTransaction });
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "Success", signature: "SIG" });
    expect(jupiter.calls.at(-1)).toEqual({ name: "execute", args: [signedTransaction] });
  });

  it("refuses a transaction paid by another wallet", async () => {
    const { harness, jupiter, token } = await realSetup();
    const other = signedTransactionFor("7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU");
    const response = await call(harness, "post", "/v1/bets/relay", token).send({ signedTransaction: other });
    expect(response.body.code).toBe("invalid_request");
    expect(jupiter.calls.some((item) => item.name === "execute")).toBe(false);
  });
});

describe("order status (FR-BET-002, INV-5)", () => {
  async function submitted() {
    const setup = await realSetup();
    await setup.build({});
    await call(setup.harness, "post", `/v1/bets/${ORDER}/submitted`, setup.token).send({ txSignature: SIGNATURE });
    const status = () => call(setup.harness, "get", `/v1/bets/${ORDER}/status`, setup.token);
    return { ...setup, status };
  }

  it("is filled only when Jupiter says filled, then the card is live", async () => {
    const { harness, jupiter, pack, status } = await submitted();
    for (const jupiterStatus of ["created", "partiallyfilled", "pending", undefined]) {
      jupiter.behaviour.getOrderStatus = () => ({ status: jupiterStatus });
      expect((await status()).body).toEqual({ status: "pending" });
    }
    jupiter.behaviour.getOrderStatus = () => ({ status: "filled" });
    expect((await status()).body).toEqual({ status: "filled" });
    expect((await harness.store.packs.get(pack.id)).cards[0].state).toBe("live");
    expect((await harness.store.realBets.getByOrder(ORDER)).txSignature).toBe(SIGNATURE);
  });

  it("marks failed orders and their cards", async () => {
    const { harness, jupiter, pack, status } = await submitted();
    jupiter.behaviour.getOrderStatus = () => ({ status: "failed" });
    expect((await status()).body).toEqual({ status: "failed" });
    expect((await harness.store.packs.get(pack.id)).cards[0].state).toBe("bet_failed");
  });

  it("treats 'no order history found' as pending, then order_unknown after 60 s", async () => {
    const { harness, jupiter, status } = await submitted();
    jupiter.behaviour.getOrderStatus = () => {
      throw recordedFailure("error-order-history-not-found");
    };
    expect((await status()).body).toEqual({ status: "pending" });
    harness.clock.now = new Date(harness.clock.now.getTime() + 61_000);
    const late = await status();
    expect(late.body).toMatchObject({ code: "order_unknown", retryable: true });
  });

  it("hides another wallet's order", async () => {
    const { harness } = await submitted();
    const other = await signIn(harness);
    expect((await call(harness, "get", `/v1/bets/${ORDER}/status`, other.token)).body.code).toBe("not_found");
  });
});

describe("collection, cash out and claim (FR-COL-001..003)", () => {
  it("lists only this wallet's real positions with plain states", async () => {
    const { harness, token } = await realSetup();
    const { body } = await call(harness, "get", "/v1/collection", token);
    expect(body.real).toHaveLength(2);
    expect(body.real[0]).toMatchObject({ side: "yes", state: "live", valueMicro: 9_380_000, costMicro: 9_567_599, contractsMicro: 18_760_000, title: "Angers: Clara Burel vs Aliona Falei — Clara Burel" });
    expect(body.real[1]).toMatchObject({ side: "no", state: "won", payoutMicro: 18_760_000 });
    expect(body.practice).toEqual([]);
  });

  it("builds a cash-out for a live position the wallet owns", async () => {
    const { harness, jupiter, token, wallet } = await realSetup();
    const response = await call(harness, "post", "/v1/positions/Cf2ahczzPGDdQ6ZdyTJTKQUU5PhtiqmYTbPxsnbvndC4/cashout", token);
    expect(response.body).toMatchObject({ transaction: expect.any(String), txMeta: { blockhash: expect.any(String) } });
    expect(jupiter.calls.find((c) => c.name === "closePosition").args).toEqual(["Cf2ahczzPGDdQ6ZdyTJTKQUU5PhtiqmYTbPxsnbvndC4", wallet.address]);
  });

  it("safety lab #6: another wallet's position is not found and nothing is built", async () => {
    const { harness, jupiter, token } = await realSetup();
    const response = await call(harness, "post", "/v1/positions/3Kz8FgYhTPXfRqC2zY6bWqyRZ2tq9nX7PdLr6m9xVw2a/cashout", token);
    expect(response.body.code).toBe("not_found");
    expect(jupiter.calls.some((c) => c.name === "closePosition")).toBe(false);
  });

  it("claims only a winning position", async () => {
    const { harness, token } = await realSetup();
    const claim = await call(harness, "post", "/v1/positions/9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM/claim", token);
    expect(claim.body.transaction).toEqual(expect.any(String));
    const notYet = await call(harness, "post", "/v1/positions/Cf2ahczzPGDdQ6ZdyTJTKQUU5PhtiqmYTbPxsnbvndC4/claim", token);
    expect(notYet.body.code).toBe("illegal_transition");
  });

  it("blocks cash out and claim from a US IP", async () => {
    const { harness, token } = await realSetup();
    const response = await call(harness, "post", "/v1/positions/Cf2ahczzPGDdQ6ZdyTJTKQUU5PhtiqmYTbPxsnbvndC4/cashout", token, US_IP);
    expect(response.body.code).toBe("region_blocked");
  });

  it("fails closed when Jupiter is down", async () => {
    const { harness, jupiter, token } = await realSetup();
    jupiter.behaviour.getPositions = () => {
      throw upstreamFailure(503, null, "down");
    };
    expect((await call(harness, "get", "/v1/collection", token)).body.code).toBe("upstream_unavailable");
  });
});
