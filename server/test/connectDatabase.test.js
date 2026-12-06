import { describe, expect, it } from "vitest";
import { connectDatabase } from "../src/db/connectDatabase.js";
import { readEnv } from "../src/env.js";

const silentLogger = { info() {} };

describe("connectDatabase", () => {
  it("uses the in-memory store in DEMO MODE without MONGODB_URI", async () => {
    await expect(connectDatabase(readEnv({}), silentLogger)).resolves.toEqual({ kind: "memory" });
  });

  it("refuses real mode without MONGODB_URI", async () => {
    await expect(connectDatabase(readEnv({ JUPITER_API_KEY: "x" }), silentLogger)).rejects.toThrow("MONGODB_URI");
  });
});
