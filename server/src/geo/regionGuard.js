import geoip from "geoip-lite";
import { BLOCKED_COUNTRIES } from "../config.js";
import { AppError } from "../errors.js";

export function lookupCountry(ip) {
  return geoip.lookup(ip ?? "")?.country ?? null;
}

export function regionGuard({ lookup = lookupCountry, logger }) {
  return function checkRegion(request, _response, next) {
    const country = lookup(request.ip);
    if (!country) logger.warn("Unknown country for a real-bet request; allowed (Jupiter still checks).");
    if (country && BLOCKED_COUNTRIES.includes(country)) {
      logger.warn(`Real-bet request blocked for country ${country}.`);
      return next(new AppError("region_blocked"));
    }
    next();
  };
}
