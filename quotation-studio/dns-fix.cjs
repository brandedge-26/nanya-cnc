// Preloaded via `node --require ./dns-fix.cjs` (see package.json scripts)
// before Next.js itself starts.
//
// Some Windows/network setups can't resolve the DNS SRV record that
// mongodb+srv:// connection strings need (even though normal DNS works
// fine), which breaks MongoDB Atlas connections with
// "querySrv ECONNREFUSED". Pointing this process at public resolvers fixes
// it without touching system-wide DNS settings. This has to run via
// --require (not inside src/lib/mongodb.ts) because `next dev`/`next start`
// hand off request handling to worker processes that don't inherit a
// DNS config set at runtime from inside the app — only env vars /
// --require preloads reach every worker.
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
