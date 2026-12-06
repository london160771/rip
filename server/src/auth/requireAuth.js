import { AppError } from "../errors.js";

const BEARER_PREFIX = "Bearer ";

export function requireAuth(tokens) {
  return function checkToken(request, _response, next) {
    const header = request.get("authorization") ?? "";
    const wallet = header.startsWith(BEARER_PREFIX) ? tokens.read(header.slice(BEARER_PREFIX.length)) : null;
    if (!wallet) return next(new AppError("auth_required"));
    request.wallet = wallet;
    next();
  };
}
