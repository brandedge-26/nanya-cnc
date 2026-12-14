import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { decideAccessRequest } from "@/lib/accessRequests";
import { sendAccessRequestDecisionEmail } from "@/lib/mailer";
import { getSiteUrl } from "@/lib/siteUrl";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const cookieStore = await cookies();
  const session = await verifySessionToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const status = body?.status;
  if (status !== "approved" && status !== "rejected") {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const updated = await decideAccessRequest(id, status, session.email);
  if (!updated) {
    return NextResponse.json({ error: "Request not found." }, { status: 404 });
  }

  await sendAccessRequestDecisionEmail({
    email: updated.email,
    status,
    studioUrl: `${getSiteUrl(request)}/`,
  });

  return NextResponse.json({ ok: true, request: updated });
}
