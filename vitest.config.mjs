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
  resolveId(id, importer) {
    if (id === "server-only") return path.join(root, "tests", "server-only-stub.ts").split(path.sep).join("/");
    // "@/x" aliases, "./x" relative imports, and root-relative "/x.ts" ids
    // (what the transform pipeline emits).
    let base;
    if (id.startsWith("@/")) base = path.join(root, id.slice(2));
    else if (id.startsWith(".") && importer) base = path.resolve(path.dirname(importer), id);
    else if (id.startsWith("/") && !id.startsWith("//")) base = path.join(root, id.slice(1));
    else return null;
    const candidates = [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")];
    const hit = candidates.find((c) => /\.(ts|tsx|js|mjs|cjs)$/.test(c) && existsSync(c));
    return hit ? hit.split(path.sep).join("/") : null;
  },
};

export default defineConfig({
  plugins: [projectAlias],
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
