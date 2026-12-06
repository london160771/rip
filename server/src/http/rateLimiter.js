import { rateLimit } from "express-rate-limit";
import { AppError } from "../errors.js";

function rateLimitHandler(_request, _response, next) {
  next(new AppError("rate_limited"));
}

export function createRateLimiter(settings) {
  return rateLimit({ ...settings, standardHeaders: "draft-8", legacyHeaders: false, handler: rateLimitHandler });
}
