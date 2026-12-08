import { describe, expect, it } from "vitest";
import { feePayerOf } from "../src/core/transactionPayer.js";
import { newWallet } from "./appHarness.js";
import { signedTransactionFor } from "./signedTransaction.js";

describe("feePayerOf", () => {
  it("reads the fee payer of versioned and legacy transactions", () => {
    const wallet = newWallet();
    expect(feePayerOf(signedTransactionFor(wallet.address))).toBe(wallet.address);
    expect(feePayerOf(signedTransactionFor(wallet.address, { versioned: false }))).toBe(wallet.address);
  });

  it("returns null for bytes that are not a transaction", () => {
    expect(feePayerOf("")).toBeNull();
    expect(feePayerOf(Buffer.from([1, 2, 3]).toString("base64"))).toBeNull();
  });
});
