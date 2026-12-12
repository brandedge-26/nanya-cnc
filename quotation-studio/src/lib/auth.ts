import { signValue, verifySignedValue } from "./signedToken";

export const ADMIN_SESSION_COOKIE = "nanya_admin_session";

export async function createSessionToken(email: string): Promise<string> {
  return signValue(email.trim().toLowerCase());
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<{ email: string } | null> {
  const email = await verifySignedValue(token);
  return email ? { email } : null;
}
