import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/catalog";

// Public endpoint — the storefront (app.js) fetches this for live pricing.
export async function GET() {
  const catalog = await getCatalog();
  return NextResponse.json(catalog);
}
