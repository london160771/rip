import mongoose from "mongoose";
import { createMemoryStore } from "../store/memoryStore.js";
import { createMongoStore } from "../store/mongoStore.js";

export async function connectDatabase(env, logger = console) {
  if (!env.mongodbUri) {
    if (env.mode === "real") throw new Error("MONGODB_URI is required when JUPITER_API_KEY is set.");
    logger.info("No MONGODB_URI: using the in-memory store (DEMO MODE).");
    return createMemoryStore();
  }
  const connection = await mongoose.createConnection(env.mongodbUri).asPromise();
  return createMongoStore(connection);
}
