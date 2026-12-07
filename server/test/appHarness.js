import bs58 from "bs58";
import request from "supertest";
import nacl from "tweetnacl";
import { createApp } from "../src/app.js";
import { readEnv } from "../src/env.js";
import { createFixtureClient } from "../src/jupiter/fixtureClient.js";
import { createMemoryStore } from "../src/store/memoryStore.js";
import { FIXTURE_NOW, silentLogger } from "./helpers.js";

export function createHarness({
  envSource = {},
  store = createMemoryStore(),
  marketSource = createFixtureClient(),
  jupiter = null,
  usdcBalanceMicro = null,
  now = FIXTURE_NOW,
} = {}) {
  const clock = { now };
  const app = createApp({
    env: readEnv(envSource),
    store,
    marketSource,
    jupiter,
    usdcBalanceMicro,
    jwtSecret: "test-secret",
    clock: () => clock.now,
    logger: silentLogger,
  });
  return { app, store, marketSource, clock, api: () => request(app) };
}

export function newWallet() {
  const keys = nacl.sign.keyPair();
  return {
    address: bs58.encode(keys.publicKey),
    sign: (message) => bs58.encode(nacl.sign.detached(new TextEncoder().encode(message), keys.secretKey)),
  };
}

export async function signIn(harness, wallet = newWallet()) {
  const { body } = await harness.api().post("/v1/auth/nonce").send({ wallet: wallet.address });
  const verified = await harness
    .api()
    .post("/v1/auth/verify")
    .send({ wallet: wallet.address, nonce: body.nonce, signature: wallet.sign(body.message) });
  return { wallet, token: verified.body.token, user: verified.body.user };
}

export function overridableMarketSource(base = createFixtureClient()) {
  const overrides = new Map();
  return {
    listEvents: (theme) => base.listEvents(theme),
    getMarket: async (marketId) => ({ ...(await base.getMarket(marketId)), ...overrides.get(marketId) }),
    override: (marketId, changes) => overrides.set(marketId, changes),
  };
}

export function bearer(token) {
  return { authorization: `Bearer ${token}` };
}
