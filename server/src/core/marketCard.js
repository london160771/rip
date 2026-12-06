import { PAYOUT_EXAMPLE_MICRO } from "../config.js";
import { chancePercent, payoutIfWinMicro } from "./money.js";
import { rarityFromYesPrice } from "./rarity.js";

const MS_PER_SECOND = 1000;

function questionFor(event, market) {
  const eventTitle = event.metadata?.title ?? "";
  if (event.markets.length === 1 && eventTitle) return eventTitle;
  return eventTitle ? `${eventTitle} — ${market.title}` : market.title;
}

export function toMarketCard(event, market) {
  const yesPriceMicro = market.pricing.buyYesPriceUsd;
  const noPriceMicro = market.pricing.buyNoPriceUsd;
  return {
    marketId: market.marketId,
    eventId: event.eventId,
    title: questionFor(event, market),
    category: event.category,
    provider: market.provider,
    yesPriceMicro,
    noPriceMicro,
    rarity: rarityFromYesPrice(yesPriceMicro),
    chanceYesPercent: chancePercent(yesPriceMicro),
    payoutYesMicro: yesPriceMicro > 0 ? payoutIfWinMicro(PAYOUT_EXAMPLE_MICRO, yesPriceMicro) : 0,
    payoutNoMicro: noPriceMicro > 0 ? payoutIfWinMicro(PAYOUT_EXAMPLE_MICRO, noPriceMicro) : 0,
    closeTime: new Date(market.closeTime * MS_PER_SECOND).toISOString(),
    status: market.status,
    result: market.result,
  };
}
