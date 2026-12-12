import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ACCESS_REQUEST_COOKIE, verifyAccessRequestToken } from "@/lib/accessSession";
import { getAccessRequestById } from "@/lib/accessRequests";

// Polled by <AccessGate> while a request is pending, so the visitor's tab
// unlocks the moment an admin approves it without needing a page reload.
export async function GET() {
  const cookieStore = await cookies();
  const requestId = await verifyAccessRequestToken(
    cookieStore.get(ACCESS_REQUEST_COOKIE)?.value
  );
  if (!requestId) {
    return NextResponse.json({ status: "none" });
  }

  const accessRequest = await getAccessRequestById(requestId);
  if (!accessRequest) {
    return NextResponse.json({ status: "none" });
  }

  return NextResponse.json({ status: accessRequest.status, email: accessRequest.email });
}
