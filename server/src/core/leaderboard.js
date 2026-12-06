import { JUDGE_OWNER_PREFIX } from "../config.js";

const DAYS_FROM_MONDAY = [6, 0, 1, 2, 3, 4, 5];
const MS_PER_DAY = 86_400_000;

export function weekStart(now) {
  const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return new Date(midnight - DAYS_FROM_MONDAY[now.getUTCDay()] * MS_PER_DAY);
}

export function profitMicro(bet) {
  if (bet.state === "cashed_out") return bet.cashoutMicro - bet.amountMicro;
  if (bet.state === "won") return bet.contractsMicro - bet.amountMicro;
  if (bet.state === "lost") return -bet.amountMicro;
  return null;
}

export function rankLeaderboard(bets, size) {
  const totals = new Map();
  for (const bet of bets) {
    const profit = profitMicro(bet);
    if (profit === null || bet.owner.startsWith(JUDGE_OWNER_PREFIX)) continue;
    const entry = totals.get(bet.owner) ?? { wallet: bet.owner, profitMicro: 0, settledBets: 0 };
    entry.profitMicro += profit;
    entry.settledBets += 1;
    totals.set(bet.owner, entry);
  }
  return [...totals.values()]
    .sort((a, b) => b.profitMicro - a.profitMicro || a.wallet.localeCompare(b.wallet))
    .slice(0, size)
    .map((entry, index) => ({ rank: index + 1, ...entry }));
}
