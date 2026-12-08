import { defineConfig } from "vitest/config";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));

/**
 * Resolves the "@/..." path alias and stubs "server-only" in plain JS.
 * (Vite's built-in alias runs inside Rolldown's native binding, which is
 * unavailable on machines where Windows Application Control blocks it.)
 */
const projectAlias = {
  name: "project-alias",
  enforce: "pre",
  resolveId(id) {
    if (id === "server-only") return path.join(root, "tests", "server-only-stub.ts");
    if (!id.startsWith("@/")) return null;
    const base = path.join(root, id.slice(2));
    const candidates = [`${base}.ts`, `${base}.tsx`, path.join(base, "index.ts"), base];
    return candidates.find((c) => /\.(ts|tsx|js|mjs)$/.test(c) && existsSync(c)) ?? null;
  },
};

export default defineConfig({
  plugins: [projectAlias],
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
