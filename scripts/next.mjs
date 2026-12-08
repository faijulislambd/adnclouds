// Runs the Next.js CLI. If the native SWC compiler cannot load (e.g. blocked by
// Windows Application Control), Next falls back to WebAssembly; on Windows its
// fallback mis-resolves the package path, so we point it at the installed copy.
// Native builds (Linux/cPanel, unblocked machines) never read this variable.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const wasmDir = path.resolve("node_modules/@next/swc-wasm-nodejs");
const env = { ...process.env };
if (!env.NEXT_TEST_WASM_DIR && existsSync(path.join(wasmDir, "wasm.js"))) {
  env.NEXT_TEST_WASM_DIR = wasmDir;
}

const nextBin = require.resolve("next/dist/bin/next");
const child = spawn(process.execPath, [nextBin, ...process.argv.slice(2)], { stdio: "inherit", env });
child.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
