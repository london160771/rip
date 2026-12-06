const MICRO_PER_USDC = 1_000_000n;
const USD_PATTERN = /^\s*\$?\s*(\d{1,6})(?:\.(\d{1,2}))?\s*$/;

export function usdTextToMicro(text) {
  const match = USD_PATTERN.exec(text);
  if (!match) return null;
  const cents = BigInt((match[2] ?? "").padEnd(2, "0"));
  return Number(BigInt(match[1]) * MICRO_PER_USDC + cents * (MICRO_PER_USDC / 100n));
}

export function payoutMicro(amountMicro, priceMicro) {
  if (!amountMicro || !priceMicro) return 0;
  return Number((BigInt(amountMicro) * MICRO_PER_USDC) / BigInt(priceMicro));
}

export function priceInCents(priceMicro) {
  return `${Math.round(priceMicro / 10_000)}¢`;
}
