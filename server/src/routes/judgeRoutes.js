import { Router } from "express";
import { PACK_RATE_LIMIT } from "../config.js";
import { createRateLimiter } from "../http/rateLimiter.js";
import { judgeBetSchema, judgePackSchema } from "../http/schemas.js";
import { parseBody } from "../http/validate.js";
import { judgeOwner } from "../packs/packService.js";
import { presentPack } from "../packs/presentPack.js";

export function judgeRoutes({ env, packService, practiceService }) {
  const router = Router();
  router.use(createRateLimiter(PACK_RATE_LIMIT));

  router.post("/pack", async (request, response) => {
    const { seed, theme } = parseBody(judgePackSchema, request.body);
    const { sessionId, pack } = await packService.openForJudge({ seed: env.mode === "demo" ? seed : undefined, theme });
    response.json({ sessionId, pack: presentPack(pack) });
  });

  router.post("/bets", async (request, response) => {
    const { sessionId, ...bet } = parseBody(judgeBetSchema, request.body);
    const owner = judgeOwner(sessionId);
    response.json(await practiceService.placeBet({ ...bet, owner, packId: sessionId, chargeBalance: false }));
  });

  return router;
}
