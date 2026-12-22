import dns from "node:dns";
import mongoose from "mongoose";
import { getEnv } from "./env";

// Kept on globalThis so hot reloads and warm serverless calls reuse one connection.
const cache = globalThis as typeof globalThis & {
  mongooseConnection?: Promise<typeof mongoose>;
};

/**
 * On some Windows PCs Node only sees a DNS server at 127.0.0.1 that refuses
 * lookups, so mongodb+srv:// addresses fail. Use public DNS in that case.
 */
function fixLoopbackDns() {
  const servers = dns.getServers();
  if (servers.every((server) => server === "127.0.0.1" || server === "::1")) {
    dns.setServers(["1.1.1.1", "8.8.8.8"]);
  }
}

export async function connectDb(): Promise<void> {
  if (!cache.mongooseConnection) {
    const url = getEnv("MONGODB_URL");
    if (url.startsWith("mongodb+srv://")) fixLoopbackDns();
    cache.mongooseConnection = mongoose.connect(url, {
      serverSelectionTimeoutMS: 10_000,
    });
  }
  try {
    await cache.mongooseConnection;
  } catch (error) {
    cache.mongooseConnection = undefined; // let the next request try again
    console.error("Database connection error:", error);
    throw new Error("Could not connect to the database");
  }
}
