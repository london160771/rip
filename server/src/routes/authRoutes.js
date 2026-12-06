import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { isValidWalletAddress } from "../auth/verifySignature.js";
import { AUTH_RATE_LIMIT } from "../config.js";
import { AppError } from "../errors.js";
import { parseBody } from "../http/validate.js";

const walletField = z.string().refine(isValidWalletAddress, "wallet must be a Solana address");
const nonceSchema = z.object({ wallet: walletField });
const verifySchema = z.object({ wallet: walletField, signature: z.string().min(1).max(200), nonce: z.string().min(1).max(64) });

function rateLimitHandler(_request, _response, next) {
  next(new AppError("rate_limited"));
}

export function authRoutes({ authService }) {
  const router = Router();
  router.use(rateLimit({ ...AUTH_RATE_LIMIT, standardHeaders: "draft-8", legacyHeaders: false, handler: rateLimitHandler }));

  router.post("/nonce", async (request, response) => {
    const { wallet } = parseBody(nonceSchema, request.body);
    response.json(await authService.issueNonce(wallet));
  });

  router.post("/verify", async (request, response) => {
    response.json(await authService.verify(parseBody(verifySchema, request.body)));
  });

  return router;
}
