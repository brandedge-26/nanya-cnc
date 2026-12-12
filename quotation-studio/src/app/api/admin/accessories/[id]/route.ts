import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { ADMIN_SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { updateAccessoryFlatPrice, updateAccessoryModelPrices } from "@/lib/catalog";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const cookieStore = await cookies();
  if (!(await verifySessionToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);

  if (body && typeof body.price === "number") {
    if (!Number.isFinite(body.price) || body.price < 0) {
      return NextResponse.json({ error: "Enter a valid price." }, { status: 400 });
    }
    await updateAccessoryFlatPrice(id, body.price);
  } else if (body && body.prices && typeof body.prices === "object") {
    const entries = Object.entries(body.prices) as [string, unknown][];
    const prices: Record<string, number | null> = {};
    for (const [modelId, value] of entries) {
      if (value === null) {
        prices[modelId] = null;
      } else if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
        prices[modelId] = value;
      } else {
        return NextResponse.json(
          { error: `Enter a valid price for ${modelId}.` },
          { status: 400 }
        );
      }
    }
    await updateAccessoryModelPrices(id, prices);
  } else {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  revalidatePath("/admin");
  revalidatePath(`/admin/accessories/${id}`);
  revalidatePath("/machine-lineup");
  revalidatePath("/");

  return NextResponse.json({ ok: true });
}
