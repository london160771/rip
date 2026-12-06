import { RARITY_LABELS } from "../config.js";

const RARITY_ORDER = ["legendary", "rare", "common"];
const X_INTENT_URL = "https://x.com/intent/post";

export function rarityCounts(cards) {
  return RARITY_ORDER.map((rarity) => ({ rarity, count: cards.filter((card) => card.rarity === rarity).length })).filter(
    (entry) => entry.count > 0,
  );
}

export function shareText(cards) {
  const summary = rarityCounts(cards)
    .map(({ rarity, count }) => `${count} ${RARITY_LABELS[rarity]}`)
    .join(", ");
  return `I just ripped a pack on Rip: ${summary}. Real prediction markets, five at a time.`;
}

export function xShareUrl(cards, siteUrl) {
  const params = new URLSearchParams({ text: shareText(cards), url: siteUrl });
  return `${X_INTENT_URL}?${params}`;
}
