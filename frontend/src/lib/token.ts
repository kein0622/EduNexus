import { toRole, type Role } from "./auth-types";

export interface TokenPayload {
  sub: string; // username
  role: Role; // 와이어의 UserRole(대문자)을 decodeToken이 내부 Role로 정규화한 값
  name: string;
  exp: number; // seconds since epoch (JWT convention)
}

// UTF-8-safe base64url (payloads may contain Korean names, etc.)
function b64urlDecode(s: string): string {
  let t = s.replace(/-/g, "+").replace(/_/g, "/");
  const pad = t.length % 4;
  if (pad) t += "=".repeat(4 - pad);
  const bin = atob(t);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function b64urlEncode(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/** Decode the payload of a JWT-shaped token (header.payload.sig). */
export function decodeToken(token: string): TokenPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const raw = JSON.parse(b64urlDecode(parts[1])) as Record<string, unknown>;
    const role = toRole(raw.role as string | undefined);
    if (!raw.sub || !role || !raw.exp) return null;
    return {
      sub: raw.sub as string,
      role,
      name: (raw.name as string) ?? (raw.sub as string),
      exp: raw.exp as number,
    };
  } catch {
    return null;
  }
}

export function isExpired(payload: TokenPayload): boolean {
  return payload.exp * 1000 <= Date.now();
}

/**
 * Encode a demo token (used only by the mock auth server). A REAL token is
 * signed by FastAPI with a server secret — this signature is a placeholder
 * and must never be trusted for authorization on the server side.
 */
export function encodeDemoToken(payload: TokenPayload): string {
  const header = b64urlEncode(JSON.stringify({ alg: "none", typ: "JWT" }));
  // 실서버와 동일하게 role은 대문자 UserRole로 직렬화 (GTS §3)
  const body = b64urlEncode(
    JSON.stringify({ ...payload, role: payload.role.toUpperCase() }),
  );
  return `${header}.${body}.demo`;
}
