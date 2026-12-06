import { Router } from "express";
import { z } from "zod";
import { parseBody } from "../http/validate.js";

const positionParams = z.object({ pubkey: z.string().min(32).max(64) });

export function positionRoutes({ betService, authenticate, region }) {
  const router = Router();
  router.use(authenticate, region);

  router.post("/:pubkey/cashout", async (request, response) => {
    const { pubkey } = parseBody(positionParams, request.params);
    response.json(await betService.buildCashOut({ wallet: request.wallet, positionPubkey: pubkey }));
  });

  router.post("/:pubkey/claim", async (request, response) => {
    const { pubkey } = parseBody(positionParams, request.params);
    response.json(await betService.buildClaim({ wallet: request.wallet, positionPubkey: pubkey }));
  });

  return router;
}
