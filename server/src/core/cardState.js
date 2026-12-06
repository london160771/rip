import { AppError } from "../errors.js";

export const CARD_STATE = {
  REVEALED: "revealed",
  BURNED: "burned",
  KEPT_PRACTICE: "kept_practice",
  BET_PENDING: "bet_pending",
  LIVE: "live",
  BET_FAILED: "bet_failed",
  CASHED_OUT: "cashed_out",
  WON: "won",
  LOST: "lost",
  CLAIMED: "claimed",
  PAID_OUT: "paid_out",
};

const LEGAL_TRANSITIONS = {
  revealed: ["burned", "kept_practice", "bet_pending"],
  bet_pending: ["live", "bet_failed"],
  live: ["cashed_out", "won", "lost"],
  won: ["claimed", "paid_out"],
};

export function canTransition(from, to) {
  return (LEGAL_TRANSITIONS[from] ?? []).includes(to);
}

export function transition(card, to, at) {
  if (!canTransition(card.state, to)) {
    throw new AppError("illegal_transition", `Cannot move a card from ${card.state} to ${to}.`);
  }
  const entry = { from: card.state, to, at: at.toISOString() };
  return { ...card, state: to, history: [...(card.history ?? []), entry] };
}
