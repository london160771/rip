import { randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import { DEMO_JWT_SECRET_BYTES, JWT_TTL } from "../config.js";

const ALGORITHM = "HS256";

export function resolveJwtSecret(env) {
  if (env.jwtSecret) return env.jwtSecret;
  if (env.mode === "real") throw new Error("JWT_SECRET is required when JUPITER_API_KEY is set.");
  return randomBytes(DEMO_JWT_SECRET_BYTES).toString("hex");
}

export function createTokenService(secret) {
  return {
    issue: (wallet) => jwt.sign({ sub: wallet }, secret, { algorithm: ALGORITHM, expiresIn: JWT_TTL }),
    read: (token) => {
      try {
        return jwt.verify(token, secret, { algorithms: [ALGORITHM] }).sub;
      } catch {
        return null;
      }
    },
  };
}
