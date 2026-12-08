/** @vitest-environment node */
import { Keypair, MessageV0, TransactionExpiredBlockheightExceededError, VersionedTransaction } from "@solana/web3.js";
import bs58 from "bs58";
import { describe, expect, it, vi } from "vitest";
import { Buffer } from "buffer";
import { signAndSend } from "../src/wallet/send.js";

const BLOCKHASH = "9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin";

function unsignedBase64(payer) {
  const message = MessageV0.compile({ payerKey: payer.publicKey, instructions: [], recentBlockhash: BLOCKHASH });
  return Buffer.from(new VersionedTransaction(message).serialize()).toString("base64");
}

describe("signAndSend (Helius path)", () => {
  it("signs with the wallet, sends with skipPreflight and maxRetries 0, confirms with Jupiter's txMeta", async () => {
    const payer = Keypair.generate();
    const connection = {
      sendRawTransaction: vi.fn(async () => "SIG"),
      confirmTransaction: vi.fn(async () => ({ value: { err: null } })),
    };
    const signTransaction = vi.fn(async (tx) => {
      tx.sign([payer]);
      return tx;
    });
    const txMeta = { blockhash: BLOCKHASH, lastValidBlockHeight: 123 };
    const signature = await signAndSend({ connection, signTransaction, transaction: unsignedBase64(payer), txMeta });
    const expected = connection.confirmTransaction.mock.calls[0][0].signature;
    expect(signature).toBe(expected);
    expect(bs58.decode(signature)).toHaveLength(64);
    expect(signTransaction).toHaveBeenCalledOnce();
    expect(connection.sendRawTransaction.mock.calls[0][1]).toEqual({ skipPreflight: true, maxRetries: 0 });
    expect(connection.confirmTransaction.mock.calls[0][0]).toEqual({ signature, blockhash: BLOCKHASH, lastValidBlockHeight: 123 });
  });

  it("reports a failed transaction with its signature", async () => {
    const payer = Keypair.generate();
    const connection = { sendRawTransaction: async () => "SIG", confirmTransaction: async () => ({ value: { err: { Custom: 1 } } }) };
    const signTransaction = async (tx) => tx;
    await expect(
      signAndSend({ connection, signTransaction, transaction: unsignedBase64(payer), txMeta: { blockhash: BLOCKHASH, lastValidBlockHeight: 1 } }),
    ).rejects.toMatchObject({ code: "order_failed" });
  });

  it("allows a retry only when the blockhash expired, otherwise says it may still land", async () => {
    const payer = Keypair.generate();
    const signTransaction = async (tx) => {
      tx.sign([payer]);
      return tx;
    };
    const run = (confirmTransaction) =>
      signAndSend({
        connection: { sendRawTransaction: async () => "SIG", confirmTransaction },
        signTransaction,
        transaction: unsignedBase64(payer),
        txMeta: { blockhash: BLOCKHASH, lastValidBlockHeight: 1 },
      });
    await expect(
      run(async () => {
        throw new TransactionExpiredBlockheightExceededError("SIG");
      }),
    ).rejects.toMatchObject({ code: "upstream_unavailable", retryable: true });
    await expect(
      run(async () => {
        throw new Error("network down");
      }),
    ).rejects.toMatchObject({ code: "order_unknown", maybeLanded: true });
  });

  it("also hands the signed transaction to Jupiter's relay and keeps resending until it settles", async () => {
    vi.useFakeTimers();
    const payer = Keypair.generate();
    let settle;
    const connection = {
      sendRawTransaction: vi.fn(async () => "SIG"),
      confirmTransaction: vi.fn(() => new Promise((resolve) => (settle = resolve))),
    };
    const relay = vi.fn(async () => ({ status: "Success" }));
    const signTransaction = async (tx) => {
      tx.sign([payer]);
      return tx;
    };
    const pending = signAndSend({ connection, signTransaction, transaction: unsignedBase64(payer), txMeta: { blockhash: BLOCKHASH, lastValidBlockHeight: 1 }, relay });
    await vi.advanceTimersByTimeAsync(4500);
    expect(connection.sendRawTransaction.mock.calls.length).toBe(3);
    expect(relay).toHaveBeenCalledOnce();
    settle({ value: { err: null } });
    const signature = await pending;
    await vi.advanceTimersByTimeAsync(10_000);
    expect(connection.sendRawTransaction.mock.calls.length).toBe(3);
    expect(relay.mock.calls[0][0]).toEqual(expect.any(String));
    expect(bs58.decode(signature)).toHaveLength(64);
    vi.useRealTimers();
  });

  it("treats an expired wait as success when the chain already has the transaction", async () => {
    const payer = Keypair.generate();
    const connection = {
      sendRawTransaction: async () => "SIG",
      confirmTransaction: async () => {
        throw new TransactionExpiredBlockheightExceededError("SIG");
      },
      getSignatureStatuses: async () => ({ value: [{ err: null, confirmationStatus: "confirmed" }] }),
    };
    const signTransaction = async (tx) => {
      tx.sign([payer]);
      return tx;
    };
    const signature = await signAndSend({ connection, signTransaction, transaction: unsignedBase64(payer), txMeta: { blockhash: BLOCKHASH, lastValidBlockHeight: 1 } });
    expect(bs58.decode(signature)).toHaveLength(64);
  });

  it("says so when the user cancels signing", async () => {
    const payer = Keypair.generate();
    const signTransaction = async () => {
      throw new Error("User rejected");
    };
    await expect(
      signAndSend({ connection: {}, signTransaction, transaction: unsignedBase64(payer), txMeta: { blockhash: BLOCKHASH, lastValidBlockHeight: 1 } }),
    ).rejects.toMatchObject({ message: "Signing was cancelled." });
  });
});
