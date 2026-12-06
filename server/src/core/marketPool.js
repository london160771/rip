import {
  BETTABLE_PROVIDERS,
  MIN_TIME_TO_CLOSE_MS,
  POOL_MAX_YES_PRICE_MICRO,
  POOL_MIN_YES_PRICE_MICRO,
} from "../config.js";
import { toMarketCard } from "./marketCard.js";

const MS_PER_SECOND = 1000;

export function hasIntegerPricing(market) {
  const pricing = market.pricing;
  return Boolean(pricing) && Number.isInteger(pricing.buyYesPriceUsd) && Number.isInteger(pricing.buyNoPriceUsd);
}

export function isBettable(market, now) {
  return (
    BETTABLE_PROVIDERS.includes(market.provider) &&
    market.status === "open" &&
    Number.isFinite(market.closeTime) &&
    market.closeTime * MS_PER_SECOND - now.getTime() > MIN_TIME_TO_CLOSE_MS &&
    hasIntegerPricing(market)
  );
}

function isInPoolPriceRange(market) {
  const yes = market.pricing.buyYesPriceUsd;
  return yes >= POOL_MIN_YES_PRICE_MICRO && yes <= POOL_MAX_YES_PRICE_MICRO;
}

export function buildMarketPool(events, now) {
  const cards = [];
  for (const event of events) {
    for (const market of event.markets ?? []) {
      if (isBettable(market, now) && isInPoolPriceRange(market)) cards.push(toMarketCard(event, market));
    }
  }
  return cards.sort((a, b) => a.marketId.localeCompare(b.marketId));
}
