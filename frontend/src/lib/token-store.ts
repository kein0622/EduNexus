/**
 * Where the JWT lives.
 *
 * A cookie (not localStorage) so that Server Components can read it via
 * `next/headers` and attach `Authorization: Bearer <JWT>` when calling the
 * FastAPI backend. The cookie is deliberately NOT httpOnly: the login response
 * hands the token to client JS (`POST /auth/login` → `{ token }`), so the
 * client has to be able to write it.
 *
 * The API is called with a Bearer header, never with cookie auth, so this
 * cookie is not a CSRF vector.
 */

export const TOKEN_COOKIE = "edunexus.token";

/** Read the token in the browser. Server code must use `serverToken()`. */
export function readTokenCookie(): string | null {
  if (typeof document === "undefined") return null;
  const hit = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${TOKEN_COOKIE}=`));
  return hit ? decodeURIComponent(hit.slice(TOKEN_COOKIE.length + 1)) : null;
}

/**
 * Write/clear the token in the browser.
 * `expiresAt` is the JWT `exp` (seconds since epoch) so the cookie dies with
 * the token instead of outliving it.
 */
export function writeTokenCookie(token: string | null, expiresAt?: number) {
  if (typeof document === "undefined") return;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  if (!token) {
    document.cookie = `${TOKEN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
    return;
  }
  const maxAge = expiresAt
    ? Math.max(0, expiresAt - Math.floor(Date.now() / 1000))
    : undefined;
  document.cookie =
    `${TOKEN_COOKIE}=${encodeURIComponent(token)}; Path=/; SameSite=Lax${secure}` +
    (maxAge !== undefined ? `; Max-Age=${maxAge}` : "");
}
