import { PACK_SIZE } from "../config.js";
import { RARITY } from "./rarity.js";
import { createSeededRandom, pickIndex } from "./seededRandom.js";

function isSpecial(card) {
  return card.rarity !== RARITY.COMMON;
}

function drawDistinct(pool, count, random) {
  const remaining = [...pool];
  const picked = [];
  const usedEvents = new Set();
  while (picked.length < count && remaining.length > 0) {
    const fresh = remaining.filter((card) => !usedEvents.has(card.eventId));
    const source = fresh.length > 0 ? fresh : remaining;
    const card = source[pickIndex(random, source.length)];
    picked.push(card);
    usedEvents.add(card.eventId);
    remaining.splice(remaining.indexOf(card), 1);
  }
  return picked;
}

function ensureSpecial(picked, pool, random) {
  if (picked.some(isSpecial)) return picked;
  const pickedIds = new Set(picked.map((card) => card.marketId));
  const specials = pool.filter((card) => isSpecial(card) && !pickedIds.has(card.marketId));
  if (specials.length === 0) return picked;
  const replacement = specials[pickIndex(random, specials.length)];
  return [...picked.slice(0, -1), replacement];
}

export function pickPack(pool, seed) {
  if (pool.length < PACK_SIZE) return null;
  const random = createSeededRandom(seed);
  const picked = drawDistinct(pool, PACK_SIZE, random);
  return ensureSpecial(picked, pool, random);
}
