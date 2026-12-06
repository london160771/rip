import mongoose from "mongoose";

export async function connectDatabase(env, logger = console) {
  if (!env.mongodbUri) {
    if (env.mode === "real") throw new Error("MONGODB_URI is required when JUPITER_API_KEY is set.");
    logger.info("No MONGODB_URI: using the in-memory store (DEMO MODE).");
    return { kind: "memory" };
  }
  await mongoose.connect(env.mongodbUri);
  return { kind: "mongo" };
}
