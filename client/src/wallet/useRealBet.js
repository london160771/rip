import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useCallback } from "react";
import { apiRequest } from "../api/apiClient.js";
import { pollOrderStatus } from "./pollOrder.js";
import { signAndSend } from "./send.js";

const NO_SIGNER = { code: "auth_required", message: "Your wallet can't sign transactions.", retryable: true, nextAction: "Connect wallet." };

export function useSignedSend(token) {
  const { connection } = useConnection();
  const { signTransaction } = useWallet();
  return useCallback(
    (built) => {
      if (!signTransaction) throw NO_SIGNER;
      const relay = (signedTransaction) => apiRequest("/v1/bets/relay", { method: "POST", token, body: { signedTransaction } });
      return signAndSend({ connection, signTransaction, transaction: built.transaction, txMeta: built.txMeta, relay });
    },
    [connection, signTransaction, token],
  );
}

export function useRealBet(token) {
  const send = useSignedSend(token);
  return useCallback(
    async ({ packId, cardIndex, side, amountMicro, onProgress }) => {
      onProgress("Building your order…");
      const built = await apiRequest("/v1/bets/build", { method: "POST", token, body: { packId, cardIndex, side, amountMicro } });
      onProgress("Sign in your wallet…");
      const markSubmitted = (txSignature) =>
        apiRequest(`/v1/bets/${built.orderPubkey}/submitted`, { method: "POST", token, body: { txSignature } });
      let txSignature;
      try {
        txSignature = await send(built);
      } catch (failure) {
        if (failure.maybeLanded) await markSubmitted(failure.signature);
        throw failure;
      }
      await markSubmitted(txSignature);
      onProgress("Waiting for the order to fill…");
      const status = await pollOrderStatus({ token, orderPubkey: built.orderPubkey });
      return { real: true, side, amountMicro, status, txSignature, orderPubkey: built.orderPubkey };
    },
    [token, send],
  );
}
