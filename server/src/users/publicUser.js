import { packsLeftToday } from "../core/packQuota.js";

export function publicUser(user, now) {
  return {
    wallet: user.wallet,
    guideDone: user.guideDone,
    practiceDone: user.practiceDone,
    practiceBalanceMicro: user.practiceBalanceMicro,
    showOnLeaderboard: Boolean(user.showOnLeaderboard),
    packsLeftToday: packsLeftToday(user, now),
  };
}
