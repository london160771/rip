import cors from "cors";
import express from "express";
import { createAuthService } from "./auth/authService.js";
import { requireAuth } from "./auth/requireAuth.js";
import { createTokenService } from "./auth/tokens.js";
import { errorHandler, notFoundHandler } from "./http/errorHandler.js";
import { authRoutes } from "./routes/authRoutes.js";
import { meRoutes } from "./routes/meRoutes.js";

const systemClock = () => new Date();

export function createApp({ env, store, jwtSecret, clock = systemClock, logger = console }) {
  const tokens = createTokenService(jwtSecret);
  const authenticate = requireAuth(tokens);
  const authService = createAuthService({ store, tokens, clock });

  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(cors({ origin: env.clientOrigin }));
  app.use(express.json({ limit: "16kb" }));

  app.get("/health", (_request, response) => {
    response.json({ ok: true, mode: env.mode });
  });
  app.use("/v1/auth", authRoutes({ authService }));
  app.use("/v1/me", meRoutes({ store, clock, authenticate }));

  app.use(notFoundHandler);
  app.use(errorHandler(logger));
  return app;
}
