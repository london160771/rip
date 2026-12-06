import { Router } from "express";
import { LEADERBOARD_SCAN_LIMIT, LEADERBOARD_SIZE, PACK_RATE_LIMIT } from "../config.js";
import { rankLeaderboard, weekStart } from "../core/leaderboard.js";
import { createRateLimiter } from "../http/rateLimiter.js";

export function leaderboardRoutes({ store, clock }) {
  const router = Router();
  router.use(createRateLimiter(PACK_RATE_LIMIT));

  router.get("/", async (_request, response) => {
    const since = weekStart(clock());
    const bets = await store.practiceBets.listSettledSince(since, LEADERBOARD_SCAN_LIMIT);
    response.json({ weekStart: since.toISOString(), entries: rankLeaderboard(bets, LEADERBOARD_SIZE) });
  });

  return router;
}
