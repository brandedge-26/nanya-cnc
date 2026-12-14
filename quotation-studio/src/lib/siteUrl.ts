// The public site URL used in emails (approval links, admin review links).
// Falls back to the incoming request's own origin when SITE_URL isn't set,
// but that origin can be a dev/tunnel/internal address — set SITE_URL in
// .env.local so emails always point at the real domain.
export function getSiteUrl(request: Request): string {
  const configured = process.env.SITE_URL;
  if (configured) return configured.replace(/\/+$/, "");
  return new URL(request.url).origin;
}
