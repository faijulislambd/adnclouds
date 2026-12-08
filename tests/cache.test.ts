import { beforeEach, describe, expect, it, vi } from "vitest";

type Doc = { _id: string; value: unknown; expiresAt: Date };
const store = new Map<string, Doc>();
let dbAvailable = true;

const collection = {
  findOne: vi.fn(async (q: { _id: string }) => {
    const d = store.get(q._id);
    return d && d.expiresAt > new Date() ? d : null;
  }),
  updateOne: vi.fn(async (q: { _id: string }, u: { $set: Omit<Doc, "_id"> }) => {
    store.set(q._id, { _id: q._id, ...u.$set });
  }),
  insertOne: vi.fn(async () => {}),
};

import { createCache } from "@/lib/cache";
import type { Db } from "mongodb";

const fakeGetDb = async () => {
  if (!dbAvailable) throw new Error("connect ECONNREFUSED");
  return { collection: () => collection } as unknown as Db;
};

let { cached, cachedList } = createCache(fakeGetDb);

beforeEach(() => {
  ({ cached, cachedList } = createCache(fakeGetDb));
  store.clear();
  dbAvailable = true;
  vi.clearAllMocks();
});

describe("cached", () => {
  it("returns a stored value without calling fn", async () => {
    store.set("k", { _id: "k", value: 42, expiresAt: new Date(Date.now() + 60_000) });
    const fn = vi.fn(async () => 1);
    expect(await cached("k", 3600, fn)).toBe(42);
    expect(fn).not.toHaveBeenCalled();
  });

  it("calls fn once on a miss and stores with the TTL", async () => {
    const fn = vi.fn(async () => ({ a: 1 }));
    const before = Date.now();
    expect(await cached("k2", 3600, fn)).toEqual({ a: 1 });
    expect(fn).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => expect(store.get("k2")).toBeDefined());
    const doc = store.get("k2")!;
    expect(doc.value).toEqual({ a: 1 });
    expect(doc.expiresAt.getTime()).toBeGreaterThanOrEqual(before + 3600_000 - 1000);
  });

  it("falls back to fn when Mongo is unreachable", async () => {
    dbAvailable = false;
    expect(await cached("k3", 3600, async () => "fresh")).toBe("fresh");
  });
});

describe("cachedList", () => {
  it("chunks large lists and reads them back in order", async () => {
    const items = Array.from({ length: 2500 }, (_, i) => i);
    const fn = vi.fn(async () => items);
    expect(await cachedList("list", 3600, fn)).toEqual(items);
    await vi.waitFor(() => expect(store.has("list:manifest")).toBe(true));
    expect([...store.keys()].filter((k) => k.startsWith("list:chunk:"))).toHaveLength(3);
    expect(await cachedList("list", 3600, fn)).toEqual(items);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});

describe("circuit breaker", () => {
  it("skips Mongo for a cooldown after a failure instead of waiting again", async () => {
    const slowFail = vi.fn(
      () => new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 50)),
    );
    const c = createCache(slowFail as unknown as () => Promise<Db>);
    expect(await c.cached("a", 60, async () => 1)).toBe(1);
    const calls = slowFail.mock.calls.length;
    const t0 = Date.now();
    expect(await c.cached("b", 60, async () => 2)).toBe(2);
    expect(Date.now() - t0).toBeLessThan(40);
    expect(slowFail.mock.calls.length).toBe(calls);
  });

  it("does not make callers wait for the cache write", async () => {
    let releaseWrite!: () => void;
    const slowCol = {
      findOne: async () => null,
      updateOne: () => new Promise<void>((r) => (releaseWrite = r)),
    };
    const c = createCache(async () => ({ collection: () => slowCol }) as unknown as Db);
    const result = await Promise.race([
      c.cached("k", 60, async () => "v"),
      new Promise((r) => setTimeout(() => r("blocked"), 100)),
    ]);
    releaseWrite?.();
    expect(result).toBe("v");
  });
});
