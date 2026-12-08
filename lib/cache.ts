import "server-only";
import type { Db } from "mongodb";
import { AVAILABILITY_LOG_COLLECTION, CACHE_COLLECTION, getDb } from "@/lib/mongo";

type CacheDoc<T> = { _id: string; value: T; expiresAt: Date };
type Manifest = { count: number; chunks: number };

let warned = false;
function warnOnce(err: unknown) {
  if (warned) return;
  warned = true;
  console.warn(`[cache] MongoDB unavailable, continuing without cache: ${(err as Error)?.message ?? err}`);
}

/** Cache helpers bound to a database getter. Mongo failures never fail the caller. */
export function createCache(getDatabase: () => Promise<Db>) {
  async function cacheCollection() {
    try {
      return (await getDatabase()).collection<CacheDoc<unknown>>(CACHE_COLLECTION);
    } catch (err) {
      warnOnce(err);
      return null;
    }
  }

  async function read<T>(key: string): Promise<T | undefined> {
    const col = await cacheCollection();
    if (!col) return undefined;
    try {
      const doc = await col.findOne({ _id: key, expiresAt: { $gt: new Date() } });
      return doc ? (doc.value as T) : undefined;
    } catch (err) {
      warnOnce(err);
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
      warnOnce(err);
    }
  }

  /** Read-through cache. */
  async function cached<T>(key: string, ttlSeconds: number, fn: () => Promise<T>): Promise<T> {
    const hit = await read<T>(key);
    if (hit !== undefined) return hit;
    const value = await fn();
    await write(key, value, ttlSeconds);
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
    await Promise.all(
      Array.from({ length: chunkCount }, (_, i) =>
        write(`${key}:chunk:${i}`, items.slice(i * chunkSize, (i + 1) * chunkSize), ttlSeconds),
      ),
    );
    // Manifest last, so readers never see a manifest without its chunks.
    await write(`${key}:manifest`, { count: items.length, chunks: chunkCount } satisfies Manifest, ttlSeconds);
    return items;
  }

  /** Best-effort log of an availability check. */
  async function logAvailability(entry: { name: string; tlds: string[]; results: unknown; checkedAt: Date }) {
    try {
      await (await getDatabase()).collection(AVAILABILITY_LOG_COLLECTION).insertOne(entry);
    } catch (err) {
      warnOnce(err);
    }
  }

  return { cached, cachedList, logAvailability };
}

export const { cached, cachedList, logAvailability } = createCache(getDb);
