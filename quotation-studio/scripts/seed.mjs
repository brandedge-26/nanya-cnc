import { MongoClient } from "mongodb";
import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";

// Some Windows/network setups can't resolve the DNS SRV record that
// mongodb+srv:// needs, even though normal DNS works fine. Pointing this
// process at public resolvers fixes it without touching system DNS settings.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const scryptAsync = promisify(scrypt);
async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = await scryptAsync(password, salt, 64);
  return `${salt}:${derivedKey.toString("hex")}`;
}

const DEFAULT_ADMIN_EMAIL = "admin@nanyacnc.com";
const DEFAULT_ADMIN_PASSWORD = "admin-123";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("Missing MONGODB_URI. Put it in .env.local and run: npm run seed");
  process.exit(1);
}

const dataPath = path.join(__dirname, "..", "public", "data.json");
const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));

const client = new MongoClient(uri);
try {
  await client.connect();
  const db = client.db(process.env.MONGODB_DB);

  const result = await db
    .collection("catalog")
    .updateOne({ _id: "main" }, { $set: data }, { upsert: true });

  console.log(
    result.upsertedCount
      ? "Created the catalog document from public/data.json."
      : "Updated the catalog document from public/data.json."
  );
  console.log(`  models: ${data.models.length}, accessories: ${data.accessories.length}`);

  // Only create the default admin if one doesn't exist yet — never overwrite
  // a password that's already been changed via /admin/settings.
  const adminResult = await db.collection("admins").updateOne(
    { email: DEFAULT_ADMIN_EMAIL },
    { $setOnInsert: { email: DEFAULT_ADMIN_EMAIL, passwordHash: await hashPassword(DEFAULT_ADMIN_PASSWORD) } },
    { upsert: true }
  );

  if (adminResult.upsertedCount) {
    console.log(`Created default admin account: ${DEFAULT_ADMIN_EMAIL} / ${DEFAULT_ADMIN_PASSWORD}`);
    console.log("  Change this password at /admin/settings after logging in.");
  } else {
    console.log(`Admin account ${DEFAULT_ADMIN_EMAIL} already exists — left its password untouched.`);
  }

  await db.collection("access_requests").createIndexes([
    { key: { createdAt: -1 } },
    { key: { status: 1, createdAt: -1 } },
    { key: { email: 1, createdAt: -1 } },
  ]);
  console.log("Ensured indexes on access_requests.");
} finally {
  await client.close();
}
