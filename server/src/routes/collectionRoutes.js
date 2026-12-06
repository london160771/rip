import { Router } from "express";

export function collectionRoutes({ practiceService, authenticate }) {
  const router = Router();
  router.use(authenticate);

  router.get("/", async (request, response) => {
    response.json({ practice: await practiceService.listWithValues(request.wallet) });
  });

  return router;
}
