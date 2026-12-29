import { fileURLToPath } from "node:url";
import path from "node:path";
import { createApp } from "./app.js";
import { loadEnvFile, readConfig } from "./config.js";
import { createResellerClient } from "./reseller.js";

// .env next to package.json, whatever the working directory (cPanel starts apps from elsewhere).
loadEnvFile(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".env"));

let config;
try {
  config = readConfig();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}

if (!config.accessKey) {
  console.warn("API_ACCESS_KEY is empty: /v1 routes are open to anyone who can reach this server.");
}
const app = createApp({ config, reseller: createResellerClient(config) });
// Passenger (cPanel) passes its own PORT; locally the default is 4000.
app.listen(config.port, () => console.log(`Reseller API listening on port ${config.port}`));
