import "server-only";
import { MongoClient, type Db } from "mongodb";
import { getEnv } from "@/lib/env";

export const CACHE_COLLECTION = "api_cache";
export const AVAILABILITY_LOG_COLLECTION = "availability_logs";

type MongoGlobal = { client?: Promise<MongoClient>; indexes?: Promise<unknown> };
const g = globalThis as typeof globalThis & { __adnMongo?: MongoGlobal };
const state: MongoGlobal = (g.__adnMongo ??= {});

/** Shared client (survives dev hot reloads); ensures the cache TTL index once. */
export async function getDb(): Promise<Db> {
  if (!state.client) {
    const client = new MongoClient(getEnv().MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
    state.client = client.connect().catch((err) => {
      state.client = undefined; // allow a later retry
      throw err;
    });
  }
  const db = (await state.client).db();
  state.indexes ??= db
    .collection(CACHE_COLLECTION)
    .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
    .catch((err) => {
      state.indexes = undefined;
      throw err;
    });
  await state.indexes;
  return db;
}
