import { config } from "./config";
import { readTokenCookie, writeTokenCookie } from "./token-store";
import { decodeToken } from "./token";

/**
 * Minimal typed REST client for the FastAPI backend.
 * Attaches the Bearer token (per 활용기술: BearerToken) when present.
 *
 * This module is for CLIENT code. Server Components must use `api-server.ts`,
 * which reads the token from `next/headers` instead of `document.cookie`.
 */

export function getToken(): string | null {
  return readTokenCookie();
}

export function setToken(token: string | null) {
  const exp = token ? decodeToken(token)?.exp : undefined;
  writeTokenCookie(token, exp);
}

/**
 * 전역 표준 응답 규격 (GTS §3). 성공/실패 모두 이 봉투에 담겨 옵니다.
 */
interface Envelope<T> {
  success: boolean;
  trace_id: string;
  data: T | null;
  error: { code: string; message: string } | null;
}

/**
 * 전역 에러 코드 (GTS §4.1). `code`로 분기하고 `message`는 사용자에게 그대로 노출합니다.
 * - AUTH_001  (401) 토큰 만료/무효 → 재로그인 유도
 * - HAVRUTA_401 (404) 토론 세션 없음
 * - DKT_301   (400) 선수과목 Lock 상태에서 응시
 * - SESA_501  (200) 클라우드 단절 → 로컬 홀딩. 에러가 아니라 HOLDING 상태
 * - SYS_500   (500) 런타임 크래시
 */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public traceId?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Shared fetch used by both the client and server clients. The caller supplies
 * the token because only it knows where to read it from.
 *
 * Unwraps the standard envelope so callers see the payload, not the wrapper.
 */
export async function requestWith<T>(
  token: string | null,
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${config.apiBase}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  if (res.status === 204) return undefined as T;

  const body = await res.text().catch(() => "");
  let envelope: Envelope<T> | null = null;
  try {
    envelope = JSON.parse(body) as Envelope<T>;
  } catch {
    // 봉투가 아닌 응답(프록시 502, HTML 오류 페이지 등)
    throw new ApiError(res.status, "SYS_500", body || res.statusText);
  }

  // success=false 는 HTTP 상태와 무관하게 실패 (SESA_501은 200으로 옴)
  if (!res.ok || envelope.success === false) {
    throw new ApiError(
      res.status,
      envelope.error?.code ?? "SYS_500",
      envelope.error?.message ?? res.statusText,
      envelope.trace_id,
    );
  }
  return envelope.data as T;
}

const request = <T>(path: string, init?: RequestInit) =>
  requestWith<T>(getToken(), path, init);

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", body: JSON.stringify(body ?? {}) }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PATCH", body: JSON.stringify(body ?? {}) }),
  del: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};
