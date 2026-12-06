import { MICRO_PER_USDC } from "../config.js";

const PERCENT_DIVISOR = MICRO_PER_USDC / 100;

export function assertMicro(value, name = "amount") {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new TypeError(`${name} must be a non-negative safe integer of micro-units`);
  }
  return value;
}

export function usdToMicro(usdText) {
  const match = /^(\d+)(?:\.(\d{1,6}))?$/.exec(String(usdText).trim());
  if (!match) throw new TypeError("not a USD amount");
  const whole = BigInt(match[1]) * BigInt(MICRO_PER_USDC);
  const fraction = BigInt((match[2] ?? "").padEnd(6, "0") || "0");
  return assertMicro(Number(whole + fraction));
}

export function contractsForAmount(amountMicro, priceMicro) {
  assertMicro(amountMicro, "amountMicro");
  assertMicro(priceMicro, "priceMicro");
  if (priceMicro === 0) throw new RangeError("price must be above zero");
  return Number((BigInt(amountMicro) * BigInt(MICRO_PER_USDC)) / BigInt(priceMicro));
}

export function payoutIfWinMicro(amountMicro, priceMicro) {
  return contractsForAmount(amountMicro, priceMicro);
}

export function valueOfContractsMicro(contractsMicro, priceMicro) {
  assertMicro(contractsMicro, "contractsMicro");
  assertMicro(priceMicro, "priceMicro");
  return Number((BigInt(contractsMicro) * BigInt(priceMicro)) / BigInt(MICRO_PER_USDC));
}

export function chancePercent(priceMicro) {
  assertMicro(priceMicro, "priceMicro");
  return Math.round(priceMicro / PERCENT_DIVISOR);
}
