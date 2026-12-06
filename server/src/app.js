import cors from "cors";
import express from "express";
import { errorHandler, notFoundHandler } from "./http/errorHandler.js";

export function createApp({ env, logger = console }) {
  const app = express();
  app.disable("x-powered-by");
  app.use(cors({ origin: env.clientOrigin }));
  app.use(express.json({ limit: "16kb" }));

  app.get("/health", (_request, response) => {
    response.json({ ok: true, mode: env.mode });
  });

  app.use(notFoundHandler);
  app.use(errorHandler(logger));
  return app;
}
