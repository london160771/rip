import { Router } from "express";
import { z } from "zod";
import { parseBody } from "../http/validate.js";
import { AppError } from "../errors.js";
import { publicUser } from "../users/publicUser.js";

const leaderboardSchema = z.object({ show: z.boolean() });

export function meRoutes({ store, clock, authenticate, realLeaderboard }) {
  const router = Router();
  router.use(authenticate);

  router.get("/", async (request, response) => {
    const user = await store.users.get(request.wallet);
    if (!user) throw new AppError("auth_required");
    response.json(publicUser(user, clock()));
  });

  router.post("/guide-done", async (request, response) => {
    const user = await store.users.setGuideDone(request.wallet);
    if (!user) throw new AppError("auth_required");
    response.json({ ok: true });
  });

  router.post("/leaderboard", async (request, response) => {
    const { show } = parseBody(leaderboardSchema, request.body);
    const user = await store.users.setShowOnLeaderboard(request.wallet, show);
    if (!user) throw new AppError("auth_required");
    realLeaderboard.forget();
    response.json(publicUser(user, clock()));
  });

  return router;
}
