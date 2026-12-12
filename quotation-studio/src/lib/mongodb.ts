import { MongoClient, type Db } from "mongodb";

// Note: the mongodb+srv:// DNS SRV fix for Windows/restricted networks lives
// in dns-fix.cjs, preloaded via `node --require` in package.json's scripts —
// it has to run before Next.js spawns its worker processes, not here.

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function createClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "Missing MONGODB_URI environment variable. Add it to .env.local (see .env.example)."
    );
  }
  return new MongoClient(uri).connect();
}

// Reuse the connection across hot-reloads in dev, and across invocations in
// the same server process in production, instead of opening a new client
// (and connection pool) on every import.
function getClientPromise(): Promise<MongoClient> {
  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClientPromise) {
      global._mongoClientPromise = createClientPromise();
    }
    return global._mongoClientPromise;
  }
  return createClientPromise();
}

let clientPromise: Promise<MongoClient> | null = null;

export async function getDb(): Promise<Db> {
  if (!clientPromise) clientPromise = getClientPromise();
  const client = await clientPromise;
  return client.db(process.env.MONGODB_DB);
}
