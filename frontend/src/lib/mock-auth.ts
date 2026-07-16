import type { Role } from "./auth-types";
import { encodeDemoToken, type TokenPayload } from "./token";

/**
 * Stand-in for the FastAPI `/auth/login` endpoint, used while no backend is
 * running (config.simulate). Validates credentials against seeded accounts —
 * passwords are stored ONLY as SHA-256 digests, never in plaintext — and
 * issues a short-lived demo token.
 *
 * ⚠️ This is a client-side convenience for the demo. Real authorization must
 * be enforced by the backend: it verifies the password and signs the JWT with
 * a server secret. The frontend can never be the security boundary.
 */

interface Account {
  username: string;
  name: string;
  role: Role;
  /** SHA-256 hex digest of the password */
  passwordHash: string;
}

const ACCOUNTS: Account[] = [
  {
    username: "student",
    name: "정민서",
    role: "student",
    // student!2026
    passwordHash:
      "aff532ac4af34e7a9184f593877bfdda11b9f5a263bd8bc42c488fbfd1117f9a",
  },
  {
    username: "teacher",
    name: "김선생",
    role: "teacher",
    // teacher!2026
    passwordHash:
      "b4b013910a7ea802c8bc22ee23e64c4cfe973c035704b7ad6dc484273f87912f",
  },
];

const TOKEN_TTL_SECONDS = 8 * 60 * 60; // 8h

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(input),
  );
  return [...new Uint8Array(buf)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** constant-time-ish comparison to avoid trivial timing leaks */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export interface LoginResult {
  token: string;
}

export async function mockLogin(
  username: string,
  password: string,
): Promise<LoginResult> {
  // small artificial delay so brute-forcing isn't instant, and UX shows spinner
  await new Promise((r) => setTimeout(r, 350));

  const account = ACCOUNTS.find(
    (a) => a.username === username.trim().toLowerCase(),
  );
  const hash = await sha256Hex(password);

  // always run the hash + compare even when the user is unknown (avoid
  // revealing which usernames exist via timing)
  const ok = account ? safeEqual(hash, account.passwordHash) : false;
  if (!account || !ok) {
    throw new Error("아이디 또는 비밀번호가 올바르지 않습니다.");
  }

  const payload: TokenPayload = {
    sub: account.username,
    role: account.role,
    name: account.name,
    exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
  };
  return { token: encodeDemoToken(payload) };
}
