import { Router } from "express";

export function collectionRoutes({ practiceService, betService, authenticate }) {
  const router = Router();
  router.use(authenticate);

  router.get("/", async (request, response) => {
    const [real, practice] = await Promise.all([
      betService.realCards(request.wallet),
      practiceService.listWithValues(request.wallet),
    ]);
    response.json({ real, practice });
  });

  return router;
}
