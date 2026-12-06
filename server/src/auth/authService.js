import { randomBytes } from "node:crypto";
import { NONCE_BYTES, NONCE_TTL_MS } from "../config.js";
import { AppError } from "../errors.js";
import { publicUser } from "../users/publicUser.js";
import { signInMessage } from "./signInMessage.js";
import { verifySignature } from "./verifySignature.js";

export function createAuthService({ store, tokens, clock }) {
  return {
    async issueNonce(wallet) {
      const nonce = randomBytes(NONCE_BYTES).toString("hex");
      await store.nonces.create({ nonce, wallet, createdAt: clock() });
      return { nonce, message: signInMessage(wallet, nonce) };
    },

    async verify({ wallet, signature, nonce }) {
      const record = await store.nonces.consume({ nonce, wallet });
      if (!record) throw new AppError("auth_failed");
      if (clock().getTime() - record.createdAt.getTime() > NONCE_TTL_MS) {
        throw new AppError("auth_failed", "Sign-in expired.");
      }
      if (!verifySignature({ wallet, message: signInMessage(wallet, nonce), signature })) {
        throw new AppError("auth_failed");
      }
      const now = clock();
      const user = await store.users.findOrCreate(wallet, now);
      return { token: tokens.issue(wallet), user: publicUser(user, now) };
    },
  };
}
