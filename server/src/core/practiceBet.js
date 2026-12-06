import { MAX_BET_MICRO, MIN_BET_MICRO } from "../config.js";
import { AppError } from "../errors.js";
import { contractsForAmount, valueOfContractsMicro } from "./money.js";

export const SIDES = ["yes", "no"];

export function assertBetAmount(amountMicro) {
  if (!Number.isSafeInteger(amountMicro) || amountMicro <= 0) throw new AppError("invalid_request", "Amount must be a whole number of micro-USDC.");
  if (amountMicro < MIN_BET_MICRO) throw new AppError("bet_too_small");
  if (amountMicro > MAX_BET_MICRO) throw new AppError("bet_too_large");
  return amountMicro;
}

export function buyPriceFor(market, side) {
  return side === "yes" ? market.pricing.buyYesPriceUsd : market.pricing.buyNoPriceUsd;
}

export function sellPriceFor(market, side) {
  return side === "yes" ? market.pricing.sellYesPriceUsd : market.pricing.sellNoPriceUsd;
}

export function entryFor(market, side, amountMicro) {
  const entryPriceMicro = buyPriceFor(market, side);
  return { entryPriceMicro, contractsMicro: contractsForAmount(amountMicro, entryPriceMicro) };
}

export function settledOutcome(bet, market) {
  if (market.result !== "yes" && market.result !== "no") return null;
  return market.result === bet.side ? "won" : "lost";
}

export function currentValueMicro(bet, market) {
  const outcome = settledOutcome(bet, market);
  if (outcome === "won") return bet.contractsMicro;
  if (outcome === "lost") return 0;
  const sellPrice = sellPriceFor(market, bet.side);
  return Number.isInteger(sellPrice) ? valueOfContractsMicro(bet.contractsMicro, sellPrice) : null;
}
