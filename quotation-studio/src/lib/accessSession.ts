import { signValue, verifySignedValue } from "./signedToken";

// Identifies a visitor's access request across visits. Unlike the admin
// session cookie this isn't an authorization grant by itself — the status
// of the request it points at (pending/approved/rejected) is what decides
// whether the Quotation Studio unlocks.
export const ACCESS_REQUEST_COOKIE = "nanya_access_request";

export async function createAccessRequestToken(requestId: string): Promise<string> {
  return signValue(requestId);
}

export async function verifyAccessRequestToken(
  token: string | undefined | null
): Promise<string | null> {
  return verifySignedValue(token);
}
