import "server-only";
import type { Db } from "mongodb";
import { AVAILABILITY_LOG_COLLECTION, CACHE_COLLECTION, getDb } from "@/lib/mongo";

type CacheDoc<T> = { _id: string; value: T; expiresAt: Date };
type Manifest = { count: number; chunks: number };

/** After a Mongo failure, skip the cache for this long instead of waiting on timeouts again. */
const COOLDOWN_MS = 60_000;

/**
 * Cache helpers bound to a database getter. Mongo failures never fail the caller:
 * a failure opens a circuit breaker (cache bypassed for COOLDOWN_MS) and writes
 * run in the background so callers never wait on them.
 */
export function createCache(getDatabase: () => Promise<Db>) {
  let downUntil = 0;

  function trip(err: unknown) {
    if (Date.now() >= downUntil) {
      console.warn(`[cache] MongoDB unavailable, bypassing cache for ${COOLDOWN_MS / 1000}s: ${(err as Error)?.message ?? err}`);
    }
    downUntil = Date.now() + COOLDOWN_MS;
  }

  async function database(): Promise<Db | null> {
    if (Date.now() < downUntil) return null;
    try {
      return await getDatabase();
    } catch (err) {
      trip(err);
      return null;
    }
  }

  async function cacheCollection() {
    const db = await database();
    return db ? db.collection<CacheDoc<unknown>>(CACHE_COLLECTION) : null;
  }

  async function read<T>(key: string): Promise<T | undefined> {
    const col = await cacheCollection();
    if (!col) return undefined;
    try {
      const doc = await col.findOne({ _id: key, expiresAt: { $gt: new Date() } });
      return doc ? (doc.value as T) : undefined;
    } catch (err) {
      trip(err);
      return undefined;
    }
  }

  async function write(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    const col = await cacheCollection();
    if (!col) return;
    try {
      await col.updateOne(
        { _id: key },
        { $set: { value, expiresAt: new Date(Date.now() + ttlSeconds * 1000) } },
        { upsert: true },
      );
    } catch (err) {
      trip(err);
    }
  }

  /** Read-through cache. */
  async function cached<T>(key: string, ttlSeconds: number, fn: () => Promise<T>): Promise<T> {
    const hit = await read<T>(key);
    if (hit !== undefined) return hit;
    const value = await fn();
    void write(key, value, ttlSeconds);
    return value;
  }

  /** Like `cached`, but stores big lists as chunk documents (each well under 16MB). */
  async function cachedList<T>(
    key: string,
    ttlSeconds: number,
    fn: () => Promise<T[]>,
    chunkSize = 1000,
  ): Promise<T[]> {
    const manifest = await read<Manifest>(`${key}:manifest`);
    if (manifest) {
      const chunks = await Promise.all(
        Array.from({ length: manifest.chunks }, (_, i) => read<T[]>(`${key}:chunk:${i}`)),
      );
      if (chunks.every(Array.isArray)) {
        const all = (chunks as T[][]).flat();
        if (all.length === manifest.count) return all;
      }
    }

    const items = await fn();
    const chunkCount = Math.ceil(items.length / chunkSize);
    // Background write; manifest last, so readers never see a manifest without its chunks.
    void Promise.all(
      Array.from({ length: chunkCount }, (_, i) =>
        write(`${key}:chunk:${i}`, items.slice(i * chunkSize, (i + 1) * chunkSize), ttlSeconds),
      ),
    ).then(() => write(`${key}:manifest`, { count: items.length, chunks: chunkCount } satisfies Manifest, ttlSeconds));
    return items;
  }

  /** Best-effort log of an availability check. */
  async function logAvailability(entry: { name: string; tlds: string[]; results: unknown; checkedAt: Date }) {
    const db = await database();
    if (!db) return;
    try {
      await db.collection(AVAILABILITY_LOG_COLLECTION).insertOne(entry);
    } catch (err) {
      trip(err);
    }
  }

  return { cached, cachedList, logAvailability };
}

export const { cached, cachedList, logAvailability } = createCache(getDb);
