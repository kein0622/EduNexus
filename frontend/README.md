# EduNexus — Frontend

참교육 · 제8회 K-디지털 트레이닝 해커톤 · **프론트엔드 & WebRTC (김현중)**

LLM과 제도 개선을 융합한 공교육 본질 회복 서비스의 웹 클라이언트입니다.

## Stack

- **Next.js 16** (App Router) · **React 19** · **TypeScript**
- **Tailwind CSS v4** + 자체 UI 프리미티브 (`src/components/ui`)
- **@xyflow/react** — 지식 노드 맵(DKT) 시각화
- **WebRTC + WebSocket** — 하브루타 실시간 토론

> Node 20+ 필요. 저장소 루트의 `.nvmrc` 사용 (`nvm use`).

## 실행

```bash
nvm use            # Node 20
npm install
cp .env.local.example .env.local
npm run dev        # http://localhost:3000
```

기본값(`NEXT_PUBLIC_SIMULATE=true`)에서는 백엔드 없이 하브루타 토론방이
로컬 시뮬레이션으로 동작합니다.

## 담당 핵심 기능

| 기능 | 경로 | 구현 |
| --- | --- | --- |
| 지식 노드 맵 (DKT) | `/student/knowledge-map` | `src/components/knowledge-map/*` — 선수 관계 레이어 레이아웃, 숙련도 노드, 상세 패널 |
| 하브루타 토론방 | `/havruta/[roomId]` | `src/components/havruta/*` — WebRTC 영상, 30초 주기 지니계수 분석, AI 개입 |
| 교사 대시보드 | `/teacher` | KEDI/DKT 리포트, 개입 알림 |

## 백엔드 연동 계약 (이형원 / 박기범 파트)

- **REST**: `src/lib/api.ts` — Bearer 토큰 자동 첨부. `NEXT_PUBLIC_API_BASE`.
- **Signaling WS**: `src/lib/signaling.ts` — `GET {WS_BASE}/ws/havruta/{roomId}`.
  메시지 타입은 `SignalMessage` 참고 (`join`/`offer`/`answer`/`ice`/`peers`/`gini` 등).
- **지니계수**: 프론트는 `src/lib/gini.ts`로 로컬 계산하지만, 서버가
  `gini` 패킷을 push하면 그대로 대체 가능 (동일한 `GiniPacket` 형태).

실 연동 시 `NEXT_PUBLIC_SIMULATE=false`로 전환하고 `useHavrutaSession`의
시뮬레이션 분기를 `SignalingClient` 이벤트로 교체하면 됩니다.

---

## 인증 API 스펙 — `POST /auth/login`

> 현재는 백엔드가 없어 `config.simulate=true`일 때 `src/lib/mock-auth.ts`가
> 이 엔드포인트를 대신합니다. FastAPI에 아래 스펙대로 구현하고
> `NEXT_PUBLIC_SIMULATE=false`로 두면 프론트 수정 없이 바로 연동됩니다.
> (호출부: `src/lib/auth.tsx`의 `login()`)

### Request

```
POST {NEXT_PUBLIC_API_BASE}/auth/login
Content-Type: application/json
```

```jsonc
{
  "username": "student",   // 앞뒤 공백 trim, 소문자 정규화 권장
  "password": "student!2026"
}
```

### Response — 200 OK

```jsonc
{
  "token": "<JWT>"          // 프론트는 이 필드만 사용
}
```

프론트는 `token`을 `localStorage["edunexus.token"]`에 저장하고, 이후 모든
REST 요청에 `Authorization: Bearer <token>`을 자동 첨부합니다
(`src/lib/api.ts`). **역할·이름 등 사용자 정보는 응답 본문이 아니라 JWT의
payload에서 파생**하므로, 아래 클레임이 반드시 포함되어야 합니다.

### JWT payload 클레임 (필수)

`src/lib/token.ts`의 `TokenPayload`와 1:1 대응합니다.

| 클레임 | 타입 | 설명 |
| --- | --- | --- |
| `sub` | string | 사용자 식별자(username) |
| `role` | `"teacher" \| "student"` | **접근 제어 및 라우팅의 기준** |
| `name` | string | 화면 표시용 이름 (예: `"정민서"`) — UTF-8 |
| `exp` | number | 만료 시각 (Unix seconds, JWT 표준). 프론트는 이 값으로 만료 시 자동 로그아웃 |

예시 payload:

```jsonc
{ "sub": "student", "role": "student", "name": "정민서", "exp": 1767312000 }
```

> 프론트는 payload를 **디코드만** 하고 서명을 검증하지 않습니다(할 수 없음).
> 서명 검증·권한 판정은 **서버가 보호 API마다 반드시** 수행해야 합니다.

### Error — 401 Unauthorized

자격증명 불일치 시 `401`. 응답 본문(text 또는 json message)은 그대로
로그인 화면 에러로 노출되므로 사용자 친화적 메시지를 권장합니다.

```jsonc
{ "message": "아이디 또는 비밀번호가 올바르지 않습니다." }
```

> 아이디 존재 여부가 노출되지 않도록, **아이디 없음/비번 틀림을 동일 메시지**로
> 응답하는 것을 권장합니다(사용자 열거 방지). 프론트 목도 동일하게 동작합니다.

### 보안 요구사항 (서버 측)

- 비밀번호는 **bcrypt/argon2**로 해시 저장 (평문·단순 SHA-256 금지 — 프론트
  목의 SHA-256은 데모 편의일 뿐 프로덕션 기준 아님)
- JWT는 **서버 시크릿으로 서명**(HS256/RS256), 짧은 만료 + 필요 시 refresh
- 모든 보호 엔드포인트에서 토큰 **서명·만료·role 검증**
- 로그인 실패 **rate limit** / 브루트포스 방어

### 참고: (선택) `GET /auth/me`

새로고침 시 프론트는 저장된 토큰의 `exp`만으로 세션을 복원하므로 필수는
아닙니다. 다만 서버가 토큰 무효화(로그아웃/차단)를 즉시 반영하려면
`GET /auth/me`(Bearer 필요, 200 시 사용자 정보 / 401 시 세션 만료)를 제공하고
가드에서 호출하도록 확장할 수 있습니다.
