import { describe, expect, it } from "vitest";
import { resolveJwtSecret } from "../src/auth/tokens.js";
import { connectDatabase } from "../src/db/connectDatabase.js";
import { readEnv } from "../src/env.js";
import { silentLogger } from "./helpers.js";

describe("startup safety", () => {
  it("uses the in-memory store in DEMO MODE without MONGODB_URI", async () => {
    const store = await connectDatabase(readEnv({}), silentLogger);
    expect(store.kind).toBe("memory");
  });

  it("refuses real mode without MONGODB_URI", async () => {
    await expect(connectDatabase(readEnv({ JUPITER_API_KEY: "x" }), silentLogger)).rejects.toThrow("MONGODB_URI");
  });

  it("refuses real mode without JWT_SECRET and makes a random demo secret", () => {
    expect(() => resolveJwtSecret(readEnv({ JUPITER_API_KEY: "x" }))).toThrow("JWT_SECRET");
    expect(resolveJwtSecret(readEnv({}))).toMatch(/^[0-9a-f]{64}$/);
    expect(() => resolveJwtSecret(readEnv({ JUPITER_API_KEY: "x", JWT_SECRET: "short" }))).toThrow("32");
    expect(resolveJwtSecret(readEnv({ JUPITER_API_KEY: "x", JWT_SECRET: "a".repeat(32) }))).toBe("a".repeat(32));
    expect(resolveJwtSecret(readEnv({ JWT_SECRET: "set" }))).toBe("set");
  });
});
