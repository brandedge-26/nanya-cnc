import { getDb } from "./mongodb";

type AdminDoc = {
  email: string;
  passwordHash: string;
};

const COLLECTION = "admins";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function getAdminByEmail(email: string) {
  const db = await getDb();
  const col = db.collection<AdminDoc>(COLLECTION);
  return col.findOne({ email: normalizeEmail(email) });
}

export async function updateAdminPassword(email: string, passwordHash: string): Promise<void> {
  const db = await getDb();
  const col = db.collection<AdminDoc>(COLLECTION);
  await col.updateOne({ email: normalizeEmail(email) }, { $set: { passwordHash } });
}

export async function listAdminEmails(): Promise<string[]> {
  const db = await getDb();
  const col = db.collection<AdminDoc>(COLLECTION);
  const admins = await col.find({}, { projection: { email: 1 } }).toArray();
  return admins.map((a) => a.email);
}
