import { Router } from "express";
import { z } from "zod";
import { CARD_STATE } from "../core/cardState.js";
import { PACK_RATE_LIMIT } from "../config.js";
import { createRateLimiter } from "../http/rateLimiter.js";
import { openPackSchema } from "../http/schemas.js";
import { parseBody } from "../http/validate.js";
import { presentPack } from "../packs/presentPack.js";

const cardParams = z.object({ id: z.string().uuid(), index: z.coerce.number().int().min(0) });

export function packRoutes({ packService, authenticate }) {
  const router = Router();
  router.use(authenticate);

  router.post("/open", createRateLimiter(PACK_RATE_LIMIT), async (request, response) => {
    const { kind, theme } = parseBody(openPackSchema, request.body);
    response.json(presentPack(await packService.openForWallet(request.wallet, kind, { theme })));
  });

  router.post("/:id/cards/:index/burn", async (request, response) => {
    const { id, index } = parseBody(cardParams, request.params);
    const pack = await packService.getOwnedPack(id, request.wallet);
    response.json(await packService.moveCard(pack, index, CARD_STATE.BURNED));
  });

  return router;
}
