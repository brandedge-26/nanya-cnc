import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";

export type AccessRequestStatus = "pending" | "approved" | "rejected";

export type AccessRequestDoc = {
  _id: ObjectId;
  email: string;
  countryCode: string;
  countryName: string;
  status: AccessRequestStatus;
  createdAt: Date;
  decidedAt: Date | null;
  decidedBy: string | null;
};

export type AccessRequest = Omit<AccessRequestDoc, "_id"> & { id: string };

const COLLECTION = "access_requests";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function toAccessRequest(doc: AccessRequestDoc): AccessRequest {
  const { _id, ...rest } = doc;
  return { id: _id.toHexString(), ...rest };
}

async function getCollection() {
  const db = await getDb();
  return db.collection<AccessRequestDoc>(COLLECTION);
}

export async function findLatestAccessRequestByEmail(
  email: string
): Promise<AccessRequest | null> {
  const col = await getCollection();
  const doc = await col.findOne(
    { email: normalizeEmail(email) },
    { sort: { createdAt: -1 } }
  );
  return doc ? toAccessRequest(doc) : null;
}

export async function getAccessRequestById(id: string): Promise<AccessRequest | null> {
  if (!ObjectId.isValid(id)) return null;
  const col = await getCollection();
  const doc = await col.findOne({ _id: new ObjectId(id) });
  return doc ? toAccessRequest(doc) : null;
}

export async function createAccessRequest(input: {
  email: string;
  countryCode: string;
  countryName: string;
}): Promise<AccessRequest> {
  const col = await getCollection();
  const doc: AccessRequestDoc = {
    _id: new ObjectId(),
    email: normalizeEmail(input.email),
    countryCode: input.countryCode,
    countryName: input.countryName,
    status: "pending",
    createdAt: new Date(),
    decidedAt: null,
    decidedBy: null,
  };
  await col.insertOne(doc);
  return toAccessRequest(doc);
}

export async function decideAccessRequest(
  id: string,
  status: AccessRequestStatus,
  decidedBy: string
): Promise<AccessRequest | null> {
  if (!ObjectId.isValid(id)) return null;
  const col = await getCollection();
  const result = await col.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { status, decidedAt: new Date(), decidedBy } },
    { returnDocument: "after" }
  );
  return result ? toAccessRequest(result) : null;
}

export async function countAccessRequestsByStatus(): Promise<
  Record<AccessRequestStatus | "total", number>
> {
  const col = await getCollection();
  const [pending, approved, rejected, total] = await Promise.all([
    col.countDocuments({ status: "pending" }),
    col.countDocuments({ status: "approved" }),
    col.countDocuments({ status: "rejected" }),
    col.countDocuments({}),
  ]);
  return { pending, approved, rejected, total };
}

export async function listAccessRequests(options: {
  status?: AccessRequestStatus | "all";
  search?: string;
  page: number;
  pageSize: number;
}): Promise<{ items: AccessRequest[]; total: number }> {
  const col = await getCollection();
  const filter: Record<string, unknown> = {};
  if (options.status && options.status !== "all") {
    filter.status = options.status;
  }
  const search = options.search?.trim();
  if (search) {
    filter.email = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  }

  const total = await col.countDocuments(filter);
  const skip = Math.max(0, (options.page - 1) * options.pageSize);
  const docs = await col
    .find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(options.pageSize)
    .toArray();

  return { items: docs.map(toAccessRequest), total };
}
