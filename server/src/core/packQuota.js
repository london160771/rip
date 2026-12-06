import { FREE_PACKS_PER_DAY } from "../config.js";

const DATE_LENGTH = 10;

export function utcDay(now) {
  return now.toISOString().slice(0, DATE_LENGTH);
}

export function packsLeftToday(user, now) {
  if (user.packDay !== utcDay(now)) return FREE_PACKS_PER_DAY;
  return Math.max(0, FREE_PACKS_PER_DAY - user.packsUsedToday);
}
