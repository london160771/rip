import { Router } from "express";
import { z } from "zod";
import { betFields } from "../http/schemas.js";
import { parseBody } from "../http/validate.js";

const buildSchema = z.object({ packId: z.string().uuid(), ...betFields });
const orderParams = z.object({ orderPubkey: z.string().min(32).max(64) });
const submittedSchema = z.object({ txSignature: z.string().min(64).max(100) });

export function betRoutes({ betService, authenticate, region }) {
  const router = Router();
  router.use(authenticate, region);

  router.post("/build", async (request, response) => {
    const input = parseBody(buildSchema, request.body);
    response.json(await betService.build({ ...input, wallet: request.wallet }));
  });

  router.post("/:orderPubkey/submitted", async (request, response) => {
    const { orderPubkey } = parseBody(orderParams, request.params);
    const { txSignature } = parseBody(submittedSchema, request.body);
    response.json(await betService.markSubmitted({ wallet: request.wallet, orderPubkey, txSignature }));
  });

  router.get("/:orderPubkey/status", async (request, response) => {
    const { orderPubkey } = parseBody(orderParams, request.params);
    response.json(await betService.status({ wallet: request.wallet, orderPubkey }));
  });

  return router;
}
