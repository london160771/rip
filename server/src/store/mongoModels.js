import mongoose from "mongoose";
import { DEFAULT_PACK_THEME, NONCE_TTL_MS, PACK_THEMES, PRACTICE_START_BALANCE_MICRO } from "../config.js";

const MS_PER_SECOND = 1000;
const { Mixed } = mongoose.Schema.Types;
const OPTIONS = { versionKey: false };

const userSchema = new mongoose.Schema(
  {
    wallet: { type: String, required: true, unique: true },
    createdAt: { type: Date, required: true },
    guideDone: { type: Boolean, default: false },
    packDay: { type: String, default: "" },
    packsUsedToday: { type: Number, default: 0 },
    practiceBalanceMicro: { type: Number, default: PRACTICE_START_BALANCE_MICRO },
    practiceDone: { type: Boolean, default: false },
    showOnLeaderboard: { type: Boolean, default: false, index: true },
  },
  OPTIONS,
);

const nonceSchema = new mongoose.Schema(
  {
    nonce: { type: String, required: true, unique: true },
    wallet: { type: String, required: true },
    createdAt: { type: Date, required: true, expires: NONCE_TTL_MS / MS_PER_SECOND },
  },
  OPTIONS,
);

const packSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    owner: { type: String, required: true, index: true },
    kind: { type: String, enum: ["real", "practice", "judge"], required: true },
    theme: { type: String, enum: PACK_THEMES, default: DEFAULT_PACK_THEME },
    seed: { type: Number, required: true },
    cards: { type: [Mixed], required: true },
    createdAt: { type: Date, required: true },
  },
  OPTIONS,
);

const practiceBetSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    owner: { type: String, required: true, index: true },
    packId: { type: String, required: true },
    cardIndex: { type: Number, required: true },
    marketId: { type: String, required: true },
    title: { type: String, required: true },
    rarity: { type: String, required: true },
    side: { type: String, enum: ["yes", "no"], required: true },
    amountMicro: { type: Number, required: true },
    entryPriceMicro: { type: Number, required: true },
    contractsMicro: { type: Number, required: true },
    state: { type: String, required: true },
    cashoutMicro: { type: Number, default: null },
    createdAt: { type: Date, required: true },
    settledAt: { type: Date, default: null, index: true },
  },
  OPTIONS,
);

const realBetSchema = new mongoose.Schema(
  {
    wallet: { type: String, required: true, index: true },
    packId: { type: String, required: true },
    cardIndex: { type: Number, required: true },
    marketId: { type: String, required: true },
    side: { type: String, enum: ["yes", "no"], required: true },
    amountMicro: { type: Number, required: true },
    orderPubkey: { type: String, required: true, unique: true },
    positionPubkey: { type: String, default: null },
    txSignature: { type: String, default: null },
    status: { type: String, required: true },
    createdAt: { type: Date, required: true },
    submittedAt: { type: Date, default: null },
  },
  OPTIONS,
);

function model(connection, name, schema) {
  return connection.models[name] ?? connection.model(name, schema);
}

export function createModels(connection) {
  return {
    User: model(connection, "User", userSchema),
    Nonce: model(connection, "Nonce", nonceSchema),
    Pack: model(connection, "Pack", packSchema),
    PracticeBet: model(connection, "PracticeBet", practiceBetSchema),
    RealBet: model(connection, "RealBet", realBetSchema),
  };
}
