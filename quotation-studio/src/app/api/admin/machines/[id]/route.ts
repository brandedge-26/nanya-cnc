import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { ADMIN_SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { updateMachinePrice } from "@/lib/catalog";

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
  const price = body?.price;

  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    return NextResponse.json({ error: "Enter a valid price." }, { status: 400 });
  }

  await updateMachinePrice(id, price);

  revalidatePath("/admin");
  revalidatePath(`/admin/machines/${id}`);
  revalidatePath("/machine-lineup");
  revalidatePath(`/machine-lineup/${id}`);
  revalidatePath("/");

  return NextResponse.json({ ok: true });
}
