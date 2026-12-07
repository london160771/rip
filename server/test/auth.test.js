import { FREE_PACKS_PER_DAY } from "../src/config.js";
import { describe, expect, it } from "vitest";
import { createHarness, newWallet, signIn } from "./appHarness.js";

const FIVE_MINUTES_MS = 5 * 60 * 1000;

async function nonceFor(harness, wallet) {
  return (await harness.api().post("/v1/auth/nonce").send({ wallet: wallet.address })).body;
}

describe("sign-in with Solana (FR-AUTH-002)", () => {
  it("gives a token for a valid signature", async () => {
    const harness = createHarness();
    const wallet = newWallet();
    const { nonce, message } = await nonceFor(harness, wallet);
    expect(message).toContain(wallet.address);
    expect(message).toContain(nonce);
    const response = await harness.api().post("/v1/auth/verify").send({ wallet: wallet.address, nonce, signature: wallet.sign(message) });
    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user.wallet).toBe(wallet.address);
  });

  it("rejects a signature from another wallet", async () => {
    const harness = createHarness();
    const wallet = newWallet();
    const { nonce, message } = await nonceFor(harness, wallet);
    const response = await harness.api().post("/v1/auth/verify").send({ wallet: wallet.address, nonce, signature: newWallet().sign(message) });
    expect(response.status).toBe(401);
    expect(response.body.code).toBe("auth_failed");
  });

  it("safety lab #1: a reused nonce gets auth_failed and no token", async () => {
    const harness = createHarness();
    const wallet = newWallet();
    const { nonce, message } = await nonceFor(harness, wallet);
    const body = { wallet: wallet.address, nonce, signature: wallet.sign(message) };
    expect((await harness.api().post("/v1/auth/verify").send(body)).status).toBe(200);
    const replay = await harness.api().post("/v1/auth/verify").send(body);
    expect(replay.status).toBe(401);
    expect(replay.body).toMatchObject({ code: "auth_failed", retryable: true });
    expect(replay.body.token).toBeUndefined();
  });

  it("rejects a nonce older than 5 minutes (INV-4)", async () => {
    const harness = createHarness();
    const wallet = newWallet();
    const { nonce, message } = await nonceFor(harness, wallet);
    harness.clock.now = new Date(harness.clock.now.getTime() + FIVE_MINUTES_MS + 1);
    const response = await harness.api().post("/v1/auth/verify").send({ wallet: wallet.address, nonce, signature: wallet.sign(message) });
    expect(response.body.code).toBe("auth_failed");
  });

  it("accepts a nonce at exactly 5 minutes", async () => {
    const harness = createHarness();
    const wallet = newWallet();
    const { nonce, message } = await nonceFor(harness, wallet);
    harness.clock.now = new Date(harness.clock.now.getTime() + FIVE_MINUTES_MS);
    const response = await harness.api().post("/v1/auth/verify").send({ wallet: wallet.address, nonce, signature: wallet.sign(message) });
    expect(response.status).toBe(200);
  });

  it("rejects a nonce issued to a different wallet", async () => {
    const harness = createHarness();
    const owner = newWallet();
    const attacker = newWallet();
    const { nonce } = await nonceFor(harness, owner);
    const message = `Sign in to Rip\n\nThis is free. It does not send a transaction or move any funds.\n\nWallet: ${attacker.address}\nNonce: ${nonce}`;
    const response = await harness.api().post("/v1/auth/verify").send({ wallet: attacker.address, nonce, signature: attacker.sign(message) });
    expect(response.body.code).toBe("auth_failed");
  });

  it("rejects a malformed wallet with invalid_request", async () => {
    const response = await createHarness().api().post("/v1/auth/nonce").send({ wallet: "not-a-wallet" });
    expect(response.status).toBe(400);
    expect(response.body.code).toBe("invalid_request");
  });
});

describe("users (FR-AUTH-003) and /v1/me", () => {
  it("keeps one user per wallet", async () => {
    const harness = createHarness();
    const wallet = newWallet();
    const first = await signIn(harness, wallet);
    const createdAt = (await harness.store.users.get(wallet.address)).createdAt;
    await harness.api().post("/v1/me/guide-done").set("authorization", `Bearer ${first.token}`);
    harness.clock.now = new Date(harness.clock.now.getTime() + 1000);
    const second = await signIn(harness, wallet);
    expect(second.user.guideDone).toBe(true);
    expect((await harness.store.users.get(wallet.address)).createdAt).toEqual(createdAt);
  });

  it("returns the user with all free packs left, the $100 practice balance and off the real leaderboard", async () => {
    const harness = createHarness();
    const { token, wallet } = await signIn(harness);
    const response = await harness.api().get("/v1/me").set("authorization", `Bearer ${token}`);
    expect(response.body).toEqual({
      wallet: wallet.address,
      guideDone: false,
      practiceDone: false,
      practiceBalanceMicro: 100_000_000,
      showOnLeaderboard: false,
      packsLeftToday: FREE_PACKS_PER_DAY,
    });
  });

  it("requires a token", async () => {
    const harness = createHarness();
    expect((await harness.api().get("/v1/me")).body.code).toBe("auth_required");
    expect((await harness.api().get("/v1/me").set("authorization", "Bearer forged")).body.code).toBe("auth_required");
  });

  it("saves guide-done per user", async () => {
    const harness = createHarness();
    const { token } = await signIn(harness);
    const done = await harness.api().post("/v1/me/guide-done").set("authorization", `Bearer ${token}`);
    expect(done.body).toEqual({ ok: true });
    const me = await harness.api().get("/v1/me").set("authorization", `Bearer ${token}`);
    expect(me.body.guideDone).toBe(true);
  });
});
