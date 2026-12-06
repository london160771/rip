import mongoose from "mongoose";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createMongoStore } from "../src/store/mongoStore.js";

const uri = process.env.MONGODB_URI_TEST;
const NOW = new Date("2026-12-06T12:00:00Z");

describe.skipIf(!uri)("Mongo store (runs only when MONGODB_URI_TEST is set)", () => {
  let connection;
  let store;

  beforeAll(async () => {
    connection = await mongoose.createConnection(uri).asPromise();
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

  it("consumes a nonce exactly once", async () => {
    await store.nonces.create({ nonce: "n1", wallet: "W1", createdAt: NOW });
    const results = await Promise.all([store.nonces.consume({ nonce: "n1", wallet: "W1" }), store.nonces.consume({ nonce: "n1", wallet: "W1" })]);
    expect(results.filter(Boolean)).toHaveLength(1);
  });
});
