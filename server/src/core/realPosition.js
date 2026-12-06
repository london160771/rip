const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);

export function microFromString(value) {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return null;
  const big = BigInt(value);
  return big > MAX_SAFE ? null : Number(big);
}

function positionState(position, side) {
  if (position.claimed) return "claimed";
  if (position.claimable) return "won";
  const result = position.marketMetadata?.result;
  if (result === "yes" || result === "no") return result === side ? "paid_out" : "lost";
  return "live";
}

function positionTitle(position) {
  const eventTitle = position.eventMetadata?.title;
  const marketTitle = position.marketMetadata?.title;
  if (eventTitle && marketTitle && eventTitle !== marketTitle) return `${eventTitle} — ${marketTitle}`;
  return eventTitle ?? marketTitle ?? position.marketId;
}

export function toRealCard(position) {
  const side = position.isYes ? "yes" : "no";
  return {
    pubkey: position.pubkey,
    marketId: position.marketId,
    title: positionTitle(position),
    marketStatus: position.marketMetadata?.status ?? null,
    side,
    contractsMicro: microFromString(position.contractsMicro),
    costMicro: microFromString(position.totalCostUsd),
    valueMicro: microFromString(position.valueUsd),
    payoutMicro: microFromString(position.payoutUsd),
    claimedMicro: microFromString(position.claimedUsd),
    openOrders: position.openOrders ?? 0,
    state: positionState(position, side),
  };
}

export const ORDER_STATUS = { FILLED: "filled", FAILED: "failed", PENDING: "pending" };

export function orderStatusFrom(jupiterStatus) {
  if (jupiterStatus === "filled") return ORDER_STATUS.FILLED;
  if (jupiterStatus === "failed") return ORDER_STATUS.FAILED;
  return ORDER_STATUS.PENDING;
}
