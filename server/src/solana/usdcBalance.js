import { SOLANA_RPC_TIMEOUT_MS, USDC_MINT } from "../config.js";
import { AppError } from "../errors.js";

export function createUsdcBalanceReader({ rpcUrl, fetchImpl = globalThis.fetch }) {
  return async function usdcBalanceMicro(owner) {
    let payload;
    try {
      const response = await fetchImpl(rpcUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "getTokenAccountsByOwner",
          params: [owner, { mint: USDC_MINT }, { encoding: "jsonParsed", commitment: "confirmed" }],
        }),
        signal: AbortSignal.timeout(SOLANA_RPC_TIMEOUT_MS),
      });
      payload = await response.json();
    } catch {
      throw new AppError("upstream_unavailable", "Can't read your USDC balance right now.");
    }
    if (!payload?.result?.value) throw new AppError("upstream_unavailable", "Can't read your USDC balance right now.");
    const total = payload.result.value.reduce(
      (sum, account) => sum + BigInt(account.account.data.parsed.info.tokenAmount.amount),
      0n,
    );
    return total > BigInt(Number.MAX_SAFE_INTEGER) ? Number.MAX_SAFE_INTEGER : Number(total);
  };
}
