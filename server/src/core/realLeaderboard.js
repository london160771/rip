const SETTLING_EVENTS = new Set(["payout_claimed", "position_lost"]);

function signedMicro(value) {
  if (typeof value === "number" && Number.isSafeInteger(value)) return value;
  if (typeof value !== "string" || !/^-?\d+$/.test(value)) return 0;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : 0;
}

function settles(event) {
  return SETTLING_EVENTS.has(event.eventType) || (event.eventType === "order_filled" && event.isBuy === false);
}

export function realProfitFromHistory(events, ripPositionPubkeys) {
  const ripPositions = new Set(ripPositionPubkeys);
  const settled = new Set();
  let profitMicro = 0;
  for (const event of events) {
    if (!ripPositions.has(event.positionPubkey)) continue;
    profitMicro += signedMicro(event.realizedPnl);
    if (settles(event)) settled.add(event.positionPubkey);
  }
  return { profitMicro, settledBets: settled.size };
}

export function rankRealLeaderboard(entries, { size, minSettled }) {
  return entries
    .filter((entry) => entry.settledBets >= minSettled)
    .sort((a, b) => b.profitMicro - a.profitMicro || a.wallet.localeCompare(b.wallet))
    .slice(0, size)
    .map((entry, index) => ({ rank: index + 1, ...entry }));
}
