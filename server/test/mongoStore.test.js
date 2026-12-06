import mongoose from "mongoose";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createMongoStore } from "../src/store/mongoStore.js";

const uri = process.env.MONGODB_URI_TEST;
const NOW = new Date("2026-12-06T12:00:00Z");
const CONNECT_TIMEOUT_MS = 8000;

async function connectOrExplain() {
  if (!uri) return null;
  try {
    return await mongoose.createConnection(uri, { serverSelectionTimeoutMS: CONNECT_TIMEOUT_MS }).asPromise();
  } catch (error) {
    console.warn(`Mongo tests skipped: MONGODB_URI_TEST is set but the database can't be reached here (${error.message}).`);
    return null;
  }
}

const reachable = await connectOrExplain();

describe.skipIf(!reachable)("Mongo store (runs only when MONGODB_URI_TEST is set and reachable)", () => {
  let connection;
  let store;

  beforeAll(async () => {
    connection = reachable;
    await connection.dropDatabase();
    store = await createMongoStore(connection);
  });

  afterAll(async () => {
    await connection?.dropDatabase();
    await connection?.close();
  });

  it("creates one user per wallet even with parallel sign-ins", async () => {
    await Promise.all([store.users.findOrCreate("W1", NOW), store.users.findOrCreate("W1", NOW)]);
    expect(await connection.models.User.countDocuments({ wallet: "W1" })).toBe(1);
  });

  it("lets exactly one of two parallel requests use the 3rd free pack (INV-3)", async () => {
    await store.users.findOrCreate("W2", NOW);
    await store.users.useFreePack("W2", "2026-12-06", 3);
    await store.users.useFreePack("W2", "2026-12-06", 3);
    const results = await Promise.all([store.users.useFreePack("W2", "2026-12-06", 3), store.users.useFreePack("W2", "2026-12-06", 3)]);
    expect(results.filter(Boolean)).toHaveLength(1);
    expect((await store.users.get("W2")).packsUsedToday).toBe(3);
    expect(await store.users.useFreePack("W2", "2026-12-07", 3)).toMatchObject({ packDay: "2026-12-07", packsUsedToday: 1 });
  });

  it("never lets the practice balance go below zero", async () => {
    await store.users.findOrCreate("W3", NOW);
    expect(await store.users.changePracticeBalance("W3", -100_000_001)).toBeNull();
    expect(await store.users.changePracticeBalance("W3", -100_000_000)).toMatchObject({ practiceBalanceMicro: 0 });
  });

  it("replaces a card only from the expected state", async () => {
    await store.packs.create({ id: "p1", owner: "W1", kind: "practice", seed: 1, cards: [{ state: "revealed" }], createdAt: NOW });
    expect(await store.packs.replaceCard("p1", 0, "revealed", { state: "burned" })).toMatchObject({ cards: [{ state: "burned" }] });
    expect(await store.packs.replaceCard("p1", 0, "revealed", { state: "burned" })).toBeNull();
  });

  it("consumes a nonce exactly once", async () => {
    await store.nonces.create({ nonce: "n1", wallet: "W1", createdAt: NOW });
    const results = await Promise.all([store.nonces.consume({ nonce: "n1", wallet: "W1" }), store.nonces.consume({ nonce: "n1", wallet: "W1" })]);
    expect(results.filter(Boolean)).toHaveLength(1);
  });
});
