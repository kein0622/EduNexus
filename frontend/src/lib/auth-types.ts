export type Role = "teacher" | "student";

/**
 * 전역 역할 열거형 (GTS §3 `UserRole`) — 서버는 대문자로 내려줍니다.
 * EVALUATOR/SYSTEM은 프론트에 해당 화면이 없어 매핑하지 않습니다.
 */
export type WireRole = "STUDENT" | "TEACHER" | "EVALUATOR" | "SYSTEM";

/**
 * 와이어 포맷 → 내부 Role. 대소문자를 모두 받아들이는 이유는 규격 충돌 때문입니다:
 * GTS는 대문자(`STUDENT`), `docs/백엔드-요청사항.md`는 소문자(`student`)를 명시합니다.
 * 백엔드 구현이 확정되면 한쪽으로 좁힐 것.
 * 매핑되지 않는 역할(EVALUATOR/SYSTEM)은 null → 로그인 거부.
 */
export function toRole(wire: string | undefined): Role | null {
  switch (wire?.toUpperCase()) {
    case "STUDENT":
      return "student";
    case "TEACHER":
      return "teacher";
    default:
      return null;
  }
}

export interface AuthUser {
  username: string;
  role: Role;
  name: string;
}

export const roleLabel: Record<Role, string> = {
  teacher: "교사",
  student: "학생",
};

export const roleHome: Record<Role, string> = {
  teacher: "/teacher",
  student: "/student",
};
