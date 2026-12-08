import { TransactionExpiredBlockheightExceededError, VersionedTransaction } from "@solana/web3.js";
import bs58 from "bs58";
import { Buffer } from "buffer";
import { RESEND_INTERVAL_MS } from "../config.js";

const SIGN_CANCELLED = { code: "auth_failed", message: "Signing was cancelled.", retryable: true, nextAction: "Try again." };
const EXPIRED = {
  code: "upstream_unavailable",
  message: "The transaction did not land on Solana in time.",
  retryable: true,
  nextAction: "Try again.",
};
const UNCONFIRMED = {
  code: "order_unknown",
  message: "We couldn't confirm the transaction. It may still land.",
  retryable: false,
  nextAction: "Check your Collection in a minute.",
  maybeLanded: true,
};

async function landedAnyway(connection, signature) {
  if (!connection.getSignatureStatuses) return false;
  try {
    const { value } = await connection.getSignatureStatuses([signature], { searchTransactionHistory: true });
    const status = value?.[0];
    return Boolean(status && !status.err && status.confirmationStatus);
  } catch {
    return false;
  }
}

function resendUntilSettled(connection, raw) {
  const send = () => connection.sendRawTransaction(raw, { skipPreflight: true, maxRetries: 0 }).catch(() => null);
  const timer = setInterval(send, RESEND_INTERVAL_MS);
  return () => clearInterval(timer);
}

export async function signAndSend({ connection, signTransaction, transaction, txMeta, relay }) {
  const unsigned = VersionedTransaction.deserialize(Buffer.from(transaction, "base64"));
  let signed;
  try {
    signed = await signTransaction(unsigned);
  } catch {
    throw SIGN_CANCELLED;
  }
  const signature = bs58.encode(signed.signatures[0]);
  const raw = signed.serialize();
  relay?.(Buffer.from(raw).toString("base64")).catch(() => null);
  let confirmation;
  let stopResending = () => {};
  try {
    await connection.sendRawTransaction(raw, { skipPreflight: true, maxRetries: 0 });
    stopResending = resendUntilSettled(connection, raw);
    confirmation = await connection.confirmTransaction(
      { signature, blockhash: txMeta.blockhash, lastValidBlockHeight: txMeta.lastValidBlockHeight },
      "confirmed",
    );
  } catch (error) {
    if (await landedAnyway(connection, signature)) return signature;
    if (error instanceof TransactionExpiredBlockheightExceededError) throw { ...EXPIRED, signature };
    throw { ...UNCONFIRMED, signature };
  } finally {
    stopResending();
  }
  if (confirmation.value.err) {
    throw { code: "order_failed", message: "The transaction failed on Solana.", retryable: true, nextAction: "Try again.", signature };
  }
  return signature;
}
