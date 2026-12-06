import { COMMON_MIN_YES_PRICE_MICRO, RARE_MIN_YES_PRICE_MICRO } from "../config.js";

export const RARITY = { COMMON: "common", RARE: "rare", LEGENDARY: "legendary" };

export function rarityFromYesPrice(yesPriceMicro) {
  if (!Number.isInteger(yesPriceMicro) || yesPriceMicro < 0) {
    throw new TypeError("yesPriceMicro must be a non-negative integer");
  }
  if (yesPriceMicro >= COMMON_MIN_YES_PRICE_MICRO) return RARITY.COMMON;
  if (yesPriceMicro >= RARE_MIN_YES_PRICE_MICRO) return RARITY.RARE;
  return RARITY.LEGENDARY;
}
