// Builds a self-contained folder for cPanel "Setup Node.js App" (Phusion Passenger).
// Output: .next/standalone  → upload its contents to the application root.
import { cpSync, existsSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const out = path.join(root, ".next", "standalone");

if (!existsSync(path.join(out, "server.js"))) {
  console.error("No .next/standalone/server.js found. Run `npm run build` first (output: \"standalone\").");
  process.exit(1);
}

// Static assets and public files are not copied by Next automatically.
cpSync(path.join(root, ".next", "static"), path.join(out, ".next", "static"), { recursive: true });
if (existsSync(path.join(root, "public"))) cpSync(path.join(root, "public"), path.join(out, "public"), { recursive: true });

// Secrets must come from cPanel's environment variables (or a .env you place on the server),
// never from the build machine.
for (const f of [".env", ".env.local", ".env.production.local"]) rmSync(path.join(out, f), { force: true });

// Passenger startup file: keep Next's server as next-server.js and wrap it.
if (!existsSync(path.join(out, "next-server.js"))) renameSync(path.join(out, "server.js"), path.join(out, "next-server.js"));
writeFileSync(
  path.join(out, "server.js"),
  `// cPanel / Passenger startup file for ADN Domain Manager.
process.env.NODE_ENV = "production";
process.env.PORT = process.env.PORT || "3000";
// cPanel often sets HOSTNAME to the machine name; Next would bind only to that.
process.env.HOSTNAME = "0.0.0.0";
require("./next-server.js");
`,
);

console.log(`cPanel bundle ready: ${path.relative(root, out)}`);
console.log("Upload its contents (including the hidden .next folder) to the Node.js app root; startup file: server.js");
