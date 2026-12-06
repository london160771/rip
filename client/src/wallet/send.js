import { VersionedTransaction } from "@solana/web3.js";
import { Buffer } from "buffer";

const SIGN_CANCELLED = { code: "auth_failed", message: "Signing was cancelled.", retryable: true, nextAction: "Try again." };
const NOT_LANDED = {
  code: "upstream_unavailable",
  message: "The transaction did not land on Solana in time.",
  retryable: true,
  nextAction: "Try again.",
};

export async function signAndSend({ connection, signTransaction, transaction, txMeta }) {
  const unsigned = VersionedTransaction.deserialize(Buffer.from(transaction, "base64"));
  let signed;
  try {
    signed = await signTransaction(unsigned);
  } catch {
    throw SIGN_CANCELLED;
  }
  const signature = await connection.sendRawTransaction(signed.serialize(), { skipPreflight: true, maxRetries: 0 });
  let confirmation;
  try {
    confirmation = await connection.confirmTransaction(
      { signature, blockhash: txMeta.blockhash, lastValidBlockHeight: txMeta.lastValidBlockHeight },
      "confirmed",
    );
  } catch {
    throw { ...NOT_LANDED, signature };
  }
  if (confirmation.value.err) {
    throw { code: "order_failed", message: "The transaction failed on Solana.", retryable: true, nextAction: "Try again.", signature };
  }
  return signature;
}
