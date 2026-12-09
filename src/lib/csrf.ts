export function getAllowedOrigins(requestHost?: string | null, appUrl?: string): Set<string> {
  const allowed = new Set<string>();
  if (appUrl) {
    try {
      allowed.add(new URL(appUrl).origin.toLowerCase());
    } catch {
      // ignore invalid URL
    }
  }
  if (requestHost) {
    allowed.add(`https://${requestHost}`.toLowerCase());
    if (
      requestHost.startsWith("localhost") ||
      requestHost.startsWith("127.0.0.1")
    ) {
      allowed.add(`http://${requestHost}`.toLowerCase());
    }
  }
  return allowed;
}

export function isTrustedOrigin(
  originOrReferer: string | null,
  requestHost?: string | null,
  appUrl?: string
): boolean {
  if (!originOrReferer) return true; // Same-origin non-browser or direct server call without Origin
  try {
    const parsedOrigin = new URL(originOrReferer).origin.toLowerCase();
    const allowed = getAllowedOrigins(requestHost, appUrl);
    return allowed.has(parsedOrigin);
  } catch {
    return false;
  }
}
