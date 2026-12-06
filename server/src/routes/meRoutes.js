import { Router } from "express";
import { AppError } from "../errors.js";
import { publicUser } from "../users/publicUser.js";

export function meRoutes({ store, clock, authenticate }) {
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

  return router;
}
