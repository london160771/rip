import { existsSync } from "node:fs";
import { createApp } from "./app.js";
import { connectDatabase } from "./db/connectDatabase.js";
import { readEnv } from "./env.js";

const envFile = new URL("../.env", import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(envFile);

const env = readEnv();
await connectDatabase(env);
const app = createApp({ env });
app.listen(env.port, () => {
  console.info(`Rip API on port ${env.port} in ${env.mode} mode.`);
});
