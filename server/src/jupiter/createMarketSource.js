import { createFixtureClient } from "./fixtureClient.js";
import { createJupiterClient } from "./jupiterClient.js";

export function createMarketSource(env) {
  return env.mode === "real" ? createJupiterClient({ apiKey: env.jupiterApiKey }) : createFixtureClient();
}
