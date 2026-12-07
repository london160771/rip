import cors from "cors";
import express from "express";
import { createAuthService } from "./auth/authService.js";
import { createBetService } from "./bets/betService.js";
import { requireAuth } from "./auth/requireAuth.js";
import { createTokenService } from "./auth/tokens.js";
import { regionGuard } from "./geo/regionGuard.js";
import { API_RATE_LIMIT } from "./config.js";
import { errorHandler, notFoundHandler } from "./http/errorHandler.js";
import { createRateLimiter } from "./http/rateLimiter.js";
import { createRealLeaderboardService } from "./leaderboard/realLeaderboardService.js";
import { createMarketService } from "./markets/marketService.js";
import { createPackService } from "./packs/packService.js";
import { createPracticeService } from "./practice/practiceService.js";
import { authRoutes } from "./routes/authRoutes.js";
import { betRoutes } from "./routes/betRoutes.js";
import { collectionRoutes } from "./routes/collectionRoutes.js";
import { judgeRoutes } from "./routes/judgeRoutes.js";
import { leaderboardRoutes } from "./routes/leaderboardRoutes.js";
import { meRoutes } from "./routes/meRoutes.js";
import { packRoutes } from "./routes/packRoutes.js";
import { positionRoutes } from "./routes/positionRoutes.js";
import { practiceRoutes } from "./routes/practiceRoutes.js";

const systemClock = () => new Date();

export function createApp({
  env,
  store,
  marketSource,
  jupiter = null,
  usdcBalanceMicro = null,
  lookupCountry,
  jwtSecret,
  clock = systemClock,
  logger = console,
}) {
  const tokens = createTokenService(jwtSecret);
  const authenticate = requireAuth(tokens);
  const authService = createAuthService({ store, tokens, clock });
  const markets = createMarketService({ source: marketSource, clock });
  const packService = createPackService({ store, markets, clock });
  const practiceService = createPracticeService({ store, markets, packs: packService, clock });
  const betService = createBetService({ env, store, jupiter, markets, packs: packService, usdcBalanceMicro, clock });
  const realLeaderboard = createRealLeaderboardService({ env, store, jupiter, clock });
  const region = regionGuard({ lookup: lookupCountry, logger });

  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", env.trustProxyHops);
  app.use(cors({ origin: env.clientOrigin }));
  app.use(express.json({ limit: "16kb" }));
  app.use("/v1", createRateLimiter(API_RATE_LIMIT));

  app.get("/health", (_request, response) => {
    response.json({ ok: true, mode: env.mode });
  });
  app.use("/v1/auth", authRoutes({ authService }));
  app.use("/v1/me", meRoutes({ store, clock, authenticate, realLeaderboard }));
  app.use("/v1/packs", packRoutes({ packService, authenticate }));
  app.use("/v1/practice", practiceRoutes({ practiceService, authenticate }));
  app.use("/v1/judge", judgeRoutes({ env, packService, practiceService }));
  app.use("/v1/bets", betRoutes({ betService, authenticate, region }));
  app.use("/v1/positions", positionRoutes({ betService, authenticate, region }));
  app.use("/v1/leaderboard", leaderboardRoutes({ store, realLeaderboard, clock }));
  app.use("/v1/collection", collectionRoutes({ practiceService, betService, authenticate }));

  app.use(notFoundHandler);
  app.use(errorHandler(logger));
  return app;
}
