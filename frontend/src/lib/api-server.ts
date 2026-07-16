import { cookies } from "next/headers";
import { requestWith } from "./api";
import { TOKEN_COOKIE } from "./token-store";
import { decodeToken, isExpired } from "./token";
import type { AuthUser } from "./auth-types";

/**
 * Server-side REST client. Same wire format as `api` (Bearer header), but the
 * token comes from the request cookies instead of `document.cookie`.
 *
 * SERVER ONLY — importing this from a Client Component will fail to build,
 * since `next/headers` has no browser equivalent.
 *
 * Note: reading cookies opts the route into dynamic rendering. That is what we
 * want here — per-student data must never be statically shared.
 */

export async function serverToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(TOKEN_COOKIE)?.value ?? null;
}

/**
 * The signed-in user as seen by the server, or null.
 *
 * ⚠️ This only DECODES the JWT — it does not verify the signature, so it must
 * never be the basis for an authorization decision. Use it to know whose data
 * to ask for; the backend re-checks the Bearer token and is the real boundary.
 */
export async function serverUser(): Promise<AuthUser | null> {
  const token = await serverToken();
  if (!token) return null;
  const payload = decodeToken(token);
  if (!payload || isExpired(payload)) return null;
  return { username: payload.sub, role: payload.role, name: payload.name };
}

export const apiServer = {
  get: async <T>(path: string) => requestWith<T>(await serverToken(), path),
  post: async <T>(path: string, body?: unknown) =>
    requestWith<T>(await serverToken(), path, {
      method: "POST",
      body: JSON.stringify(body ?? {}),
    }),
};
