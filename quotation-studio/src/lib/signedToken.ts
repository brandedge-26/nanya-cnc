// Uses the Web Crypto API (not node:crypto) so this also works unmodified
// in the Edge runtime, where middleware.ts needs to verify tokens.

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error(
      "Missing SESSION_SECRET environment variable. Add it to .env.local (see .env.example)."
    );
  }
  return secret;
}

// Token shape: "<64-char sha256 hex signature>.<value>" — the signature is
// always exactly 64 hex characters, so a value containing "." is recovered
// by slicing rather than splitting on ".".
export async function signValue(value: string): Promise<string> {
  const signature = await sha256Hex(`${value}:${getSecret()}`);
  return `${signature}.${value}`;
}

export async function verifySignedValue(
  token: string | undefined | null
): Promise<string | null> {
  if (!token || token.length < 66 || token[64] !== ".") return null;
  const signature = token.slice(0, 64);
  const value = token.slice(65);
  const expected = await sha256Hex(`${value}:${getSecret()}`);
  if (signature !== expected) return null;
  return value;
}
