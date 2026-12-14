import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ACCESS_REQUEST_COOKIE, createAccessRequestToken } from "@/lib/accessSession";
import {
  createAccessRequest,
  findLatestAccessRequestByEmail,
} from "@/lib/accessRequests";
import { sendAccessRequestCreatedEmail } from "@/lib/mailer";
import { COUNTRY_CODES } from "@/lib/countryCodes";
import { getSiteUrl } from "@/lib/siteUrl";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function setAccessCookie(requestId: string) {
  const cookieStore = await cookies();
  cookieStore.set(ACCESS_REQUEST_COOKIE, await createAccessRequestToken(requestId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const countryCode = typeof body?.countryCode === "string" ? body.countryCode.trim() : "";
  const countryName = typeof body?.countryName === "string" ? body.countryName.trim() : "";

  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  const knownCountry = COUNTRY_CODES.find(
    (c) => c.dial === countryCode && c.name === countryName
  );
  if (!knownCountry) {
    return NextResponse.json({ error: "Select your country code." }, { status: 400 });
  }

  // Returning visitors who already have a decision on file are reattached
  // to it instead of creating a duplicate row / re-notifying the admin.
  const existing = await findLatestAccessRequestByEmail(email);
  if (existing && existing.status !== "rejected") {
    await setAccessCookie(existing.id);
    return NextResponse.json({ ok: true, status: existing.status });
  }

  const created = await createAccessRequest({ email, countryCode, countryName });
  await setAccessCookie(created.id);

  await sendAccessRequestCreatedEmail({
    email: created.email,
    countryCode: created.countryCode,
    countryName: created.countryName,
    accessPanelUrl: `${getSiteUrl(request)}/admin/access-panel`,
  });

  return NextResponse.json({ ok: true, status: created.status });
}
