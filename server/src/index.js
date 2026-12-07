import { existsSync } from "node:fs";
import { createApp } from "./app.js";
import { resolveJwtSecret } from "./auth/tokens.js";
import { connectDatabase } from "./db/connectDatabase.js";
import { readEnv } from "./env.js";
import { createFixtureClient } from "./jupiter/fixtureClient.js";
import { createJupiterClient } from "./jupiter/jupiterClient.js";
import { createUsdcBalanceReader } from "./solana/usdcBalance.js";

const envFile = new URL("../.env", import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(envFile);

const env = readEnv();
if (env.mode === "real" && !env.heliusRpcUrl) throw new Error("HELIUS_RPC_URL is required when JUPITER_API_KEY is set.");
if (env.mode === "real" && !process.env.CLIENT_ORIGIN) throw new Error("CLIENT_ORIGIN is required when JUPITER_API_KEY is set.");
const store = await connectDatabase(env);
const jupiter = env.mode === "real" ? createJupiterClient({ apiKey: env.jupiterApiKey }) : null;
const app = createApp({
  env,
  store,
  marketSource: jupiter ?? createFixtureClient(),
  jupiter,
  usdcBalanceMicro: env.heliusRpcUrl ? createUsdcBalanceReader({ rpcUrl: env.heliusRpcUrl }) : null,
  jwtSecret: resolveJwtSecret(env),
});
app.listen(env.port, () => {
  console.info(`Rip API on port ${env.port} in ${env.mode} mode with ${store.kind} store.`);
});
