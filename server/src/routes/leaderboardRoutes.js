import { Router } from "express";
import { z } from "zod";
import { LEADERBOARD_SCAN_LIMIT, LEADERBOARD_SIZE, PACK_RATE_LIMIT } from "../config.js";
import { rankLeaderboard, weekStart } from "../core/leaderboard.js";
import { createRateLimiter } from "../http/rateLimiter.js";
import { parseBody } from "../http/validate.js";

const boardQuery = z.object({ board: z.enum(["practice", "real"]).default("practice") });

export function leaderboardRoutes({ store, realLeaderboard, clock }) {
  const router = Router();
  router.use(createRateLimiter(PACK_RATE_LIMIT));

  router.get("/", async (request, response) => {
    const { board } = parseBody(boardQuery, request.query);
    if (board === "real") {
      response.json({ board, ...(await realLeaderboard.board()) });
      return;
    }
    const since = weekStart(clock());
    const bets = await store.practiceBets.listSettledSince(since, LEADERBOARD_SCAN_LIMIT);
    response.json({ board, weekStart: since.toISOString(), entries: rankLeaderboard(bets, LEADERBOARD_SIZE) });
  });

  return router;
}
