import { z } from "zod";
import { PACK_SIZE } from "../config.js";
import { SIDES } from "../core/practiceBet.js";

const MAX_SEED = 2 ** 31 - 1;

export const betFields = {
  cardIndex: z.number().int().min(0).max(PACK_SIZE - 1),
  side: z.enum(SIDES),
  amountMicro: z.number().int().positive(),
};

export const openPackSchema = z.object({ kind: z.enum(["real", "practice"]) });
export const practiceBetSchema = z.object({ packId: z.string().uuid(), ...betFields });
export const judgePackSchema = z.object({ seed: z.number().int().min(0).max(MAX_SEED).optional() });
export const judgeBetSchema = z.object({ sessionId: z.string().uuid(), ...betFields });
