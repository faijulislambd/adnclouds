// Startup file for cPanel (Phusion Passenger), which loads apps with require().
// The service is written as ES modules, so load it with a dynamic import.
import("./src/server.js").catch((err) => {
  console.error(err);
  process.exit(1);
});
