import { TransactionExpiredBlockheightExceededError, VersionedTransaction } from "@solana/web3.js";
import bs58 from "bs58";
import { Buffer } from "buffer";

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

export async function signAndSend({ connection, signTransaction, transaction, txMeta }) {
  const unsigned = VersionedTransaction.deserialize(Buffer.from(transaction, "base64"));
  let signed;
  try {
    signed = await signTransaction(unsigned);
  } catch {
    throw SIGN_CANCELLED;
  }
  const signature = bs58.encode(signed.signatures[0]);
  let confirmation;
  try {
    await connection.sendRawTransaction(signed.serialize(), { skipPreflight: true, maxRetries: 0 });
    confirmation = await connection.confirmTransaction(
      { signature, blockhash: txMeta.blockhash, lastValidBlockHeight: txMeta.lastValidBlockHeight },
      "confirmed",
    );
  } catch (error) {
    if (error instanceof TransactionExpiredBlockheightExceededError) throw { ...EXPIRED, signature };
    throw { ...UNCONFIRMED, signature };
  }
  if (confirmation.value.err) {
    throw { code: "order_failed", message: "The transaction failed on Solana.", retryable: true, nextAction: "Try again.", signature };
  }
  return signature;
}
