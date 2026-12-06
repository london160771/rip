import { Router } from "express";
import { z } from "zod";
import { practiceBetSchema } from "../http/schemas.js";
import { parseBody } from "../http/validate.js";

const betParams = z.object({ id: z.string().uuid() });

export function practiceRoutes({ practiceService, authenticate }) {
  const router = Router();
  router.use(authenticate);

  router.post("/bets", async (request, response) => {
    const input = parseBody(practiceBetSchema, request.body);
    response.json(await practiceService.placeBet({ ...input, owner: request.wallet, chargeBalance: true }));
  });

  router.post("/bets/:id/cashout", async (request, response) => {
    const { id } = parseBody(betParams, request.params);
    response.json(await practiceService.cashOut({ owner: request.wallet, betId: id }));
  });

  return router;
}
