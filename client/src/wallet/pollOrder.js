import { apiRequest } from "../api/apiClient.js";
import { ORDER_POLL_INTERVAL_MS, ORDER_POLL_LIMIT_MS } from "../config.js";

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function pollOrderStatus({ token, orderPubkey, intervalMs = ORDER_POLL_INTERVAL_MS, limitMs = ORDER_POLL_LIMIT_MS }) {
  const attempts = Math.ceil(limitMs / intervalMs);
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    await wait(intervalMs);
    try {
      const { status } = await apiRequest(`/v1/bets/${orderPubkey}/status`, { token });
      if (status === "filled" || status === "failed") return status;
    } catch (error) {
      if (error.code === "order_unknown") return "unknown";
      if (!error.retryable) throw error;
    }
  }
  return "unknown";
}
