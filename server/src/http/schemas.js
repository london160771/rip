import { z } from "zod";
import { DEFAULT_PACK_THEME, PACK_SIZE, PACK_THEMES } from "../config.js";
import { SIDES } from "../core/practiceBet.js";

const MAX_SEED = 2 ** 31 - 1;

export const betFields = {
  cardIndex: z.number().int().min(0).max(PACK_SIZE - 1),
  side: z.enum(SIDES),
  amountMicro: z.number().int().positive(),
};

const theme = z.enum(PACK_THEMES).default(DEFAULT_PACK_THEME);

export const openPackSchema = z.object({ kind: z.enum(["real", "practice"]), theme });
export const practiceBetSchema = z.object({ packId: z.string().uuid(), ...betFields });
export const judgePackSchema = z.object({ seed: z.number().int().min(0).max(MAX_SEED).optional(), theme });
export const judgeBetSchema = z.object({ sessionId: z.string().uuid(), ...betFields });
