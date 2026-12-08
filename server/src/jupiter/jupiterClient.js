import { DEFAULT_PACK_THEME, JUPITER_BASE_URL, JUPITER_HISTORY_PAGE_END, JUPITER_POOL_EVENT_COUNT, JUPITER_POSITIONS_PAGE_END, JUPITER_TIMEOUT_MS } from "../config.js";
import { AppError } from "../errors.js";
import { isAllowedRoute } from "./endpoints.js";

const RETRYABLE_METHODS = new Set(["GET"]);

async function readBody(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function upstreamError(status, body) {
  const error = new AppError("upstream_unavailable", `Jupiter answered ${status}.`);
  error.upstream = { status, code: body?.code ?? body?.error?.code ?? null, message: body?.message ?? body?.error ?? null };
  return error;
}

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
    if (!response.ok) throw upstreamError(response.status, await readBody(response));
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
    listEvents: (theme = DEFAULT_PACK_THEME) =>
      request("GET", "/events", {
        query: {
          includeMarkets: true,
          start: 0,
          end: JUPITER_POOL_EVENT_COUNT,
          ...(theme === DEFAULT_PACK_THEME ? { filter: "trending" } : { category: theme }),
        },
      }),
    getMarket: (marketId) => request("GET", `/markets/${encodeURIComponent(marketId)}`),
    createOrder: (order) => request("POST", "/orders", { body: order }),
    execute: (signedTransaction) => request("POST", "/execute", { body: { signedTransaction } }),
    getOrderStatus: (orderPubkey) => request("GET", `/orders/status/${encodeURIComponent(orderPubkey)}`),
    getPositions: (ownerPubkey) =>
      request("GET", "/positions", { query: { ownerPubkey, start: 0, end: JUPITER_POSITIONS_PAGE_END } }),
    getHistory: (ownerPubkey) => request("GET", "/history", { query: { ownerPubkey, start: 0, end: JUPITER_HISTORY_PAGE_END } }),
    closePosition: (positionPubkey, ownerPubkey) =>
      request("DELETE", `/positions/${encodeURIComponent(positionPubkey)}`, { body: { ownerPubkey } }),
    claimPosition: (positionPubkey, ownerPubkey) =>
      request("POST", `/positions/${encodeURIComponent(positionPubkey)}/claim`, { body: { ownerPubkey } }),
  };
}
