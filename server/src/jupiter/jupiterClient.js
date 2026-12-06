import { JUPITER_BASE_URL, JUPITER_POOL_EVENT_COUNT, JUPITER_TIMEOUT_MS } from "../config.js";
import { AppError } from "../errors.js";
import { isAllowedRoute } from "./endpoints.js";

const RETRYABLE_METHODS = new Set(["GET"]);

export function createJupiterClient({
  apiKey,
  baseUrl = JUPITER_BASE_URL,
  fetchImpl = globalThis.fetch,
  timeoutMs = JUPITER_TIMEOUT_MS,
}) {
  async function send(method, path, { query, body } = {}) {
    if (!isAllowedRoute(method, path)) throw new Error(`Jupiter route not allowed: ${method} ${path}`);
    const url = new URL(baseUrl + path);
    for (const [key, value] of Object.entries(query ?? {})) url.searchParams.set(key, String(value));
    const headers = { "x-api-key": apiKey };
    if (body) headers["content-type"] = "application/json";
    const response = await fetchImpl(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) throw new AppError("upstream_unavailable", `Jupiter answered ${response.status}.`);
    return response.json();
  }

  async function request(method, path, options) {
    try {
      return await send(method, path, options);
    } catch (error) {
      if (error instanceof AppError) throw error;
      if (!RETRYABLE_METHODS.has(method)) throw new AppError("upstream_unavailable");
      try {
        return await send(method, path, options);
      } catch (retryError) {
        if (retryError instanceof AppError) throw retryError;
        throw new AppError("upstream_unavailable");
      }
    }
  }

  return {
    listEvents: () =>
      request("GET", "/events", {
        query: { includeMarkets: true, filter: "trending", start: 0, end: JUPITER_POOL_EVENT_COUNT },
      }),
    getMarket: (marketId) => request("GET", `/markets/${encodeURIComponent(marketId)}`),
    createOrder: (order) => request("POST", "/orders", { body: order }),
    getOrderStatus: (orderPubkey) => request("GET", `/orders/status/${encodeURIComponent(orderPubkey)}`),
    getPositions: (ownerPubkey) => request("GET", "/positions", { query: { ownerPubkey } }),
    closePosition: (positionPubkey) => request("DELETE", `/positions/${encodeURIComponent(positionPubkey)}`),
    claimPosition: (positionPubkey) => request("POST", `/positions/${encodeURIComponent(positionPubkey)}/claim`),
  };
}
