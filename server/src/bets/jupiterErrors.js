import { AppError } from "../errors.js";

const UPSTREAM_CODE_MAP = {
  unsupported_region: "region_blocked",
  kalshi_buys_disabled: "market_closed",
};

const MINIMUM_ORDER = /minimum order/i;

export function mapOrderError(error) {
  const upstream = error?.upstream;
  if (!upstream) return error;
  const mapped = UPSTREAM_CODE_MAP[upstream.code];
  if (mapped) return new AppError(mapped);
  if (typeof upstream.message === "string" && MINIMUM_ORDER.test(upstream.message)) return new AppError("bet_too_small");
  return error;
}
