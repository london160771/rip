import { DEFAULT_CLIENT_ORIGIN, DEFAULT_PORT, DEFAULT_TRUST_PROXY_HOPS } from "./config.js";

export function readEnv(source = process.env) {
  const jupiterApiKey = source.JUPITER_API_KEY || "";
  return {
    mode: jupiterApiKey ? "real" : "demo",
    jupiterApiKey,
    mongodbUri: source.MONGODB_URI || "",
    jwtSecret: source.JWT_SECRET || "",
    heliusRpcUrl: source.HELIUS_RPC_URL || "",
    trustProxyHops: Number(source.TRUST_PROXY_HOPS) || DEFAULT_TRUST_PROXY_HOPS,
    port: Number(source.PORT) || DEFAULT_PORT,
    clientOrigin: source.CLIENT_ORIGIN || DEFAULT_CLIENT_ORIGIN,
  };
}
