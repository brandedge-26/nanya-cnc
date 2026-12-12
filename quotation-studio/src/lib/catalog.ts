import { getDb } from "./mongodb";

export type SpecSection = { title: string; rows: [string, string][] };

export type Machine = {
  id: string;
  name: string;
  series: string;
  description: string;
  image: string;
  price: number;
  travel: [number, number, number];
  load: string;
  table: string;
  weight: string;
  specs: SpecSection[];
};

export type AccessoryVariant = { sizeMm: number; price: number | null };

export type Accessory = {
  id: string;
  name: string;
  short: string;
  category: string;
  description: string;
  icon: string;
  price: number | null;
  defaultSizeMm?: number;
  variants?: AccessoryVariant[];
};

export type Catalog = {
  models: Machine[];
  accessories: Accessory[];
  prices: Record<string, Record<string, number>>;
  terms: string[];
  included: string[];
};

type CatalogDoc = Catalog & { _id: string };

const COLLECTION = "catalog";
const DOC_ID = "main";

async function getCollection() {
  const db = await getDb();
  return db.collection<CatalogDoc>(COLLECTION);
}

export async function getCatalog(): Promise<Catalog> {
  const col = await getCollection();
  const doc = await col.findOne({ _id: DOC_ID });
  if (!doc) {
    throw new Error(
      "Catalog not found in MongoDB. Run `npm run seed` to load it from data.json."
    );
  }
  const { _id, ...catalog } = doc;
  void _id;
  return catalog;
}

export async function updateMachinePrice(id: string, price: number): Promise<void> {
  const col = await getCollection();
  await col.updateOne(
    { _id: DOC_ID, "models.id": id },
    { $set: { "models.$.price": price } }
  );
}

export async function updateAccessoryFlatPrice(id: string, price: number): Promise<void> {
  const col = await getCollection();
  await col.updateOne(
    { _id: DOC_ID, "accessories.id": id },
    { $set: { "accessories.$.price": price } }
  );
}

export async function updateAccessoryModelPrices(
  accessoryId: string,
  modelPrices: Record<string, number | null>
): Promise<void> {
  const col = await getCollection();
  const set: Record<string, number> = {};
  const unset: Record<string, ""> = {};
  for (const [modelId, price] of Object.entries(modelPrices)) {
    const key = `prices.${modelId}.${accessoryId}`;
    if (price === null) unset[key] = "";
    else set[key] = price;
  }

  if (Object.keys(set).length) {
    await col.updateOne({ _id: DOC_ID }, { $set: set });
  }
  if (Object.keys(unset).length) {
    await col.updateOne({ _id: DOC_ID }, { $unset: unset });
  }
}
