const ERROR_TABLE = {
  auth_failed: { status: 401, retryable: true, message: "Sign-in failed.", nextAction: "Sign in again." },
  auth_required: { status: 401, retryable: true, message: "Please connect your wallet.", nextAction: "Connect wallet." },
  pack_limit_reached: { status: 429, retryable: false, message: "No free packs left. New packs at 00:00 UTC.", nextAction: "Come back after 00:00 UTC or open a practice pack." },
  pool_empty: { status: 503, retryable: true, message: "Not enough open markets to make a pack.", nextAction: "Try again in a minute." },
  bet_too_small: { status: 400, retryable: false, message: "Minimum bet is $5.", nextAction: "Raise to $5." },
  bet_too_large: { status: 400, retryable: false, message: "Maximum bet is $50.", nextAction: "Lower to $50." },
  insufficient_usdc: { status: 400, retryable: false, message: "Not enough USDC.", nextAction: "Add USDC (see Docs)." },
  market_closed: { status: 409, retryable: false, message: "This market is closed.", nextAction: "Pick another card." },
  region_blocked: { status: 451, retryable: false, message: "Real betting is not available in your region.", nextAction: "Use practice mode." },
  order_failed: { status: 502, retryable: true, message: "The order failed.", nextAction: "Try again." },
  order_unknown: { status: 504, retryable: true, message: "Still processing — check Collection.", nextAction: "Check Collection later." },
  upstream_unavailable: { status: 503, retryable: true, message: "The market service is not responding.", nextAction: "Try again." },
  illegal_transition: { status: 409, retryable: false, message: "That card can't do that right now.", nextAction: "Refresh." },
  rate_limited: { status: 429, retryable: true, message: "Too many requests.", nextAction: "Wait a minute and try again." },
  real_disabled: { status: 409, retryable: false, message: "Real bets are off in DEMO MODE.", nextAction: "Open a practice pack." },
  invalid_request: { status: 400, retryable: false, message: "The request is not valid.", nextAction: "Check the input and try again." },
  not_found: { status: 404, retryable: false, message: "Not found.", nextAction: "Go back." },
  internal_error: { status: 500, retryable: true, message: "Something went wrong.", nextAction: "Try again." },
};

export class AppError extends Error {
  constructor(code, message) {
    const entry = ERROR_TABLE[code] ?? ERROR_TABLE.internal_error;
    super(message ?? entry.message);
    this.code = ERROR_TABLE[code] ? code : "internal_error";
    this.status = entry.status;
    this.retryable = entry.retryable;
    this.nextAction = entry.nextAction;
  }

  toJSON() {
    return { code: this.code, message: this.message, retryable: this.retryable, nextAction: this.nextAction };
  }
}

export function toAppError(error) {
  return error instanceof AppError ? error : new AppError("internal_error");
}
