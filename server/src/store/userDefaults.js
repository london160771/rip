import { PRACTICE_START_BALANCE_MICRO } from "../config.js";

export function newUser(wallet, now) {
  return {
    wallet,
    createdAt: now,
    guideDone: false,
    packDay: "",
    packsUsedToday: 0,
    practiceBalanceMicro: PRACTICE_START_BALANCE_MICRO,
    practiceDone: false,
    showOnLeaderboard: false,
  };
}
