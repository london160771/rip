import mongoose from "mongoose";
import { NONCE_TTL_MS, PRACTICE_START_BALANCE_MICRO } from "../config.js";

const MS_PER_SECOND = 1000;

const userSchema = new mongoose.Schema(
  {
    wallet: { type: String, required: true, unique: true },
    createdAt: { type: Date, required: true },
    guideDone: { type: Boolean, default: false },
    packDay: { type: String, default: "" },
    packsUsedToday: { type: Number, default: 0 },
    practiceBalanceMicro: { type: Number, default: PRACTICE_START_BALANCE_MICRO },
    practiceDone: { type: Boolean, default: false },
  },
  { versionKey: false },
);

const nonceSchema = new mongoose.Schema(
  {
    nonce: { type: String, required: true, unique: true },
    wallet: { type: String, required: true },
    createdAt: { type: Date, required: true, expires: NONCE_TTL_MS / MS_PER_SECOND },
  },
  { versionKey: false },
);

export function createModels(connection) {
  return {
    User: connection.models.User ?? connection.model("User", userSchema),
    Nonce: connection.models.Nonce ?? connection.model("Nonce", nonceSchema),
  };
}
