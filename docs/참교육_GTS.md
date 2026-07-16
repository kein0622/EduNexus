## 1. 기본 명세

### 1.1 기술 스택 명세 (Tech Stack Matrix)

시스템의 안정성과 호환성을 보장하고 공교육 인프라 규제를 충족하기 위해, 2026년 기준 검증된 롱텀서포트(LTS) 및 최신 상용 버전을 기준으로 기술 스택을 구성합니다.

| **분류** | **기술 세부 항목 (Tech Item)** | **버전 (Version)** | **도입 목적 및 역할  PRD+ 1** |
| --- | --- | --- | --- |
| **Frontend** | Next.js (TypeScript) | v15.x (App Router) | 반응형 웹 UI 구성, SSR을 통한 초기 렌더링 성능 최적화 및 배리어프리 지원 |
|  | WebRTC (SimplePeer) | 2026 표준 규격 | 하브루타 토론방 내 학생 간 실시간 웹캠 및 음성 스트리밍 환경 구축 |
| **Backend** | FastAPI (Python) | v0.111.x | 비동기(Asyncio) 처리를 통한 고성능 API 엔드포인트 및 SSE/WebSockets 오케스트레이션 |
| **Database** | PostgreSQL | v16.x | 핵심 도메인 엔티티, 성취도 평가 원장 및 지식 맵 상태의 관계형 데이터 영구 저장 |
|  | Redis | v7.2.x | 30초 주기 토론 발화 로그 인메모리 버퍼링, 분산 락, SSE 알림 배포 Pub/Sub 인프라 |
| **AI & Vector** | Ollama | v0.1.x (Local) | 로컬 에지 환경에서의 BGE-M3 임베딩 가속 및 오프라인 SESA Path A 유사도 연산 |
|  | LangGraph | v0.0.x (Python) | 멀티에이전트(퍼실리테이터, RAG, 평가) 간의 상태 전이 및 복잡한 워크플로우 제어 |
|  | BGE-M3 | Latest (HuggingFace) | 구술 설명 검증(Path A)을 위한 다국어 고성능 시맨틱 임베딩 모델 |
|  | OpenAI GPT-4o | 2026-05-13 버전 | 클라우드 기반 SESA Path B 인지 구조 정밀 논리 검증 및 정형 JSON 분석 |

### 1.2 기술적 의존성 주입 (DI) 컨벤션

- **표준 패턴 명시**: 고수준 정책이 외부 세부사항에 오염되지 않도록 아키텍처적 의존성 맵을 준수하며, 프레임워크 레벨에서는 FastAPI의 `Depends`를 활용한 생성자 주입(Constructor Injection)을 표준 패턴으로 강제하여 험블 객체와 비즈니스 로직의 결합도를 격리합니다.

```python
# 백엔드(FastAPI) DI 컨벤션 예시 구조
from fastapi import Depends
from app.domain.interfaces import DatabaseGateway
from app.infrastructure.persistence import PostgresDatabaseAdapter

# 어댑터 레이어의 험블 객체를 런타임에 주입
def get_database_gateway() -> DatabaseGateway:
    return PostgresDatabaseAdapter()

class VerifyOralExplanationUseCase:
    def __init__(self, db_gateway: DatabaseGateway = Depends(get_database_gateway)):
        self.db_gateway = db_gateway  # 고수준 유즈케이스는 인터페이스에만 의존
```

### 1.3 표준 작업 폴더 구조

SAD의 4개 논리 계층(도메인, 애플리케이션, 어댑터, 프레임워크)과 공통/공유 컴포넌트(Shared) 분리 기준을 엄격히 반영한 모노레포 및 백엔드 디렉토리 구조입니다.

```mermaid
graph TD
    root[project-root] --> frontend[frontend/ - Next.js]
    root --> backend[backend/ - FastAPI]

    backend --> app[app/]
    app --> domain[domain/ - 도메인 계층: 순수 비즈니스 엔티티 및 규칙]
    domain --> d_entities[entities/ - Student, KnowledgeMap, DiscussionSession]
    domain --> d_rules[rules/ - GiniFormula, CosineMatcher]

    app --> application[application/ - 애플리케이션 계층: 유즈케이스 컴포넌트]
    application --> usecases[usecases/ - AnalyzeUtteranceGini, VerifyOralExplanation]

    app --> adapters[adapters/ - 어댑터 계층: 인터페이스 데이터 변환 격벽]
    adapters --> controllers[controllers/ - DashboardController, EvaluationController]
    adapters --> gateways[gateways/ - DatabaseGateway, AIInferenceGateway]
    adapters --> mappers[mappers/ - DataMapper: DTO <-> Entity 변환]

    app --> infrastructure[infrastructure/ - 프레임워크 및 드라이버 계층: 험블 객체]
    infrastructure --> web[web/ - FastAPI Routes, WebSockets, SSE]
    infrastructure --> persistence[persistence/ - PostgreSQL ORMModels, RedisClient]
    infrastructure --> ai_models[ai_models/ - OllamaClient, LangGraphOrchestrator, OpenAIClient]

    app --> shared[shared/ - 공유 컴포넌트 계층: 공통 폐쇄 원칙 적용]
    shared --> security[security/ - CryptoComp: AES-256, TLS 1.3]
    shared --> observability[observability/ - PipelineComp: 표준 로깅 및 데이터 파이프라인]
```

### 폴더별 목적 기술 명세

1. **`domain/`**: 외부 프레임워크나 라이브러리에 절대 의존하지 않는 계층입니다. 지니계수 계산 공식, 코사인 유사도 임계치 검증 등 시스템의 핵심 핵심 정책을 보관합니다.
2. **`application/`**: PRD에 명시된 비즈니스 시나리오를 실행하는 유즈케이스 컴포넌트 영역입니다. `domain` 엔티티를 활용해 흐름을 제어합니다.
3. **`adapters/`**: 기술 스택 변경 시 내부 로직을 보호하는 격벽입니다. HTTP 요청이나 DB 테이블 로우를 도메인 객체(Entity) 및 DTO로 상호 변환합니다.
4. **`infrastructure/`**: 외부 인프라 및 도구 세트와 직접 연결되는 '험블 객체(Humble Object)'의 집합소입니다. 자체 비즈니스 로직 없이 API 호출, 데이터베이스 쿼리 실행, 소켓 전송만 수행합니다.
5. **`shared/`**: `CryptoComp`(COPPA 보안 대응) 및 `PipelineComp`(데이터 가관측성 확보)와 같이 시스템 전반의 비기능적 요구사항을 충족하기 위한 공통 모듈을 독립 관리합니다[cite: 2].

## 2. 시스템 컴포넌트 및 도메인 아키텍처

### 2.1 도메인 및 컴포넌트 구조도

외부 세부사항(FastAPI, PostgreSQL 등)을 배제하고 핵심 도메인과 유즈케이스 컴포넌트 간의 상속·구현 및 의존 방향을 정형화한 구조도입니다. 상위 추상 인터페이스를 `adapters/gateways`와 `application/usecases`가 공유함으로써 의존성 역전 원칙(DIP)을 달성합니다.

```mermaid
classDiagram
    %% 도메인 계층 (Domain Layer)
    namespace Domain_Layer {
        class CoreEntity {
            <<Abstract>>
            +String id
            +validate() Boolean
        }
        class Student {
            +String name
            +String target_major
            +Boolean is_진로결정형
        }
        class DiscussionSession {
            +String session_id
            +List~String~ participant_ids
            +Map~String, int~ utterance_counts
            +record_utterance(String student_id, int words)
        }
        class KnowledgeMap {
            +String node_id
            +String concept_name
            +List~String~ prerequisites
            +Boolean is_mastered
        }

        class GiniFormula {
            <<Domain Service>>
            +calculate_gini(Map~String, int~ counts) float
        }
        class CosineSimilarityMatcher {
            <<Domain Service>>
            +is_valid_similarity(float score, float threshold) Boolean
        }
    }

    CoreEntity <|-- Student
    CoreEntity <|-- DiscussionSession
    CoreEntity <|-- KnowledgeMap

    %% 애플리케이션 계층 (Application Layer)
    namespace Application_Layer {
        class AnalyzeUtteranceGiniUseCase {
            -DatabaseGateway db_gateway
            -GiniFormula gini_formula
            +execute(String session_id) GiniAlertDTO
        }
        class VerifyOralExplanationUseCase {
            -DatabaseGateway db_gateway
            -AIInferenceGateway ai_gateway
            -CosineSimilarityMatcher matcher
            +execute(String student_id, String node_id, String text) SesaResultDTO
        }
    }

    %% 어댑터 계층 (Interface Adapters Layer - Gateways)
    namespace Interface_Adapters {
        class DatabaseGateway {
            <<Interface>>
            +load_discussion_session(String id) DiscussionSession
            +save_discussion_session(DiscussionSession session) void
            +load_knowledge_map(String student_id) List~KnowledgeMap~
            +update_knowledge_node(String student_id, String node_id, Boolean status) void
        }
        class AIInferenceGateway {
            <<Interface>>
            +get_embedding_vector(String text) List~float~
            +analyze_logical_correctness(String text, String concept) String
        }
    }

    %% 의존성 방향 (애플리케이션 -> 도메인 및 인터페이스)
    AnalyzeUtteranceGiniUseCase --> DiscussionSession : Uses
    AnalyzeUtteranceGiniUseCase --> GiniFormula : Invokes
    AnalyzeUtteranceGiniUseCase --> DatabaseGateway : Depends

    VerifyOralExplanationUseCase --> KnowledgeMap : Uses
    VerifyOralExplanationUseCase --> CosineSimilarityMatcher : Invokes
    VerifyOralExplanationUseCase --> DatabaseGateway : Depends
    VerifyOralExplanationUseCase --> AIInferenceGateway : Depends

    style Domain_Layer fill:#f9f,stroke:#333,stroke-width:2px
    style Application_Layer fill:#bbf,stroke:#333,stroke-width:1px
    style Interface_Adapters fill:#ddf,stroke:#333,stroke-width:1px
```

### 2.2 도메인 협업 흐름 (SESA 구술 검증 및 Failover 시나리오)

PRD 및 SAD 시나리오 B에 근거하여, 학생이 구술 설명을 제출했을 때 발생하는 내부 컴포넌트 간 호출 시점과 외부 인프라 장애 시의 격리 격벽 데이터 흐름을 명시합니다.
순환 참조를 원천 차단하기 위해 모든 메시지는 단방향으로 흐르며, 계층 간 데이터 교환에는 불변(Immutability) DTO를 사용합니다

```mermaid
sequenceDiagram
    autonumber
    actor S as Student (UI)
    participant C as EvaluationController
    participant UC as VerifyOralExplanationUseCase
    participant AI as AIInferenceGateway
    participant DB as DatabaseGateway

    S->>C: 구술 설명 제출 (Speech-to-Text 데이터 포함)
    Note over C: 계층 격벽: 입력 데이터를 Request DTO로 바인딩
    C->>UC: execute(student_id, node_id, text_expl)
    UC->>DB: load_knowledge_map(student_id)
    DB-->>UC: KnowledgeMap 객체 (Prerequisite 상태 검증 완료)
    
    Note over UC: [Path A] 로컬 에지 시맨틱 매핑 시작
    UC->>AI: get_embedding_vector(text_expl)
    Note over AI: Infrastructure: Ollama 가속 기반 BGE-M3 연산
    AI-->>UC: Text Embedding Vector 반환
    Note over UC: CosineSimilarityMatcher 도메인 서비스 구동 (결과: 0.78 >= 임계치 0.75)
    
    Note over UC: [Path B] 클라우드 GPT-4o JSON 분석 연계
    UC->>AI: analyze_logical_correctness(text_expl, concept)
    
    alt 클라우드 API 호출 정상 성공 가동
        AI-->>UC: logical_correctness: "PASS" (JSON DTO)
    else 클라우드 네트워크 단절 또는 타임아웃 발생 (Failover 가동)
        AI-->>UC: Infrastructure Error (Timeout / Rate Limit)
        Note over UC: 시스템 홀딩 런타임 발동<br/>Path A 결과가 합격선이므로 비즈니스 인터럽트 차단
        UC->>DB: enqueue_failover_task(task_data)
        Note over UC: 백그라운드 재처리 큐에 비동기 등록
    end
    
    UC->>DB: update_knowledge_node(student_id, node_id, is_mastered=True)
    DB-->>UC: 원장 반영 완료
    Note over UC: 비즈니스 결과물을 통산 정형 Response DTO로 래핑
    UC-->>C: SesaResultDTO (status="PASS", failover_triggered=True/False)
    C-->>S: 구술 검증 통과 알림 및 지식 맵 갱신 UI 출력

```

#### 계층 간 데이터 교환을 위한 DTO 명세 (Python / FastAPI 스펙)

```python
from pydantic import BaseModel, Field
from typing import List, Optional

class OralExplanationRequestDTO(BaseModel):
    """어댑터 인입 단계에서의 학생 구술 검증 요청 규격"""
    student_id: str = Field(..., description="학생 고유 식별자")
    node_id: str = Field(..., description="검증 대상 지식 개념 노드 ID")
    text_explanation: str = Field(..., description="STT를 통해 변환된 구술 설명 텍스트")

class SesaResultDTO(BaseModel):
    """유즈케이스 연산 완료 후 컨트롤러로 반환되는 최종 정형 결과 규격"""
    node_id: str = Field(..., description="검증 대상 지식 개념 노드 ID")
    logical_correctness: str = Field(..., description="최종 인지 상태 판정 결과 ('PASS' 또는 'FAIL')")
    cosine_similarity_score: float = Field(..., description="Path A 매핑 결과 코사인 유사도 점수")
    failover_triggered: bool = Field(..., description="클라우드 단절로 인한 로컬 홀딩 및 비동기 큐 인입 여부")
    updated_at: str = Field(..., description="원장 기록 및 처리 시간 표준 데이터")
```

## 3. 전역 데이터 규격

- **전역 열거형 (Global Enums):** 시스템 전체에서 공통으로 사용하는 상태값이나 등급을 정의한 독립적 상수 집합

```python
from enum import Enum

class UserRole(str, Enum):
    """시스템 접근 권한 제어를 위한 사용자 역할 정의"""
    STUDENT = "STUDENT"          # 학생 액터
    TEACHER = "TEACHER"          # 교사 액터
    EVALUATOR = "EVALUATOR"      # 대학 입학사정관 및 교육 당국
    SYSTEM = "SYSTEM"            # 시스템 오케스트레이터

class LearningStyleType(str, Enum):
    """DMSS(다중 학습 양식) 선택 미디어 유형"""
    TEXT = "TEXT"                # 텍스트 교재
    AI_CHAT = "AI_CHAT"          # AI 문답 인터랙션
    VIDEO = "VIDEO"              # 비디오 콘텐츠
    HUMAN_TUTOR = "HUMAN_TUTOR"  # 인간 교사 매칭

class SesaStatus(str, Enum):
    """SESA 구술 검증 엔진의 최종 마스터리 판정 상태"""
    PASS = "PASS"                # 인지 상태 검증 통과 (is_mastered = TRUE)
    FAIL = "FAIL"                # 불합격 및 오답/복습 스케줄링 진입
    HOLDING = "HOLDING"          # 클라우드 단절로 인한 로컬 에지 기반 임시 홀딩 상태

class CareerTrackType(str, Enum):
    """다차원 가치 진단에 따른 학생 진로 상태 분류"""
    DECIDED = "DECIDED"          # 진로 결정형 (목표 학과 매핑 및 DKT 과목 추천 적용)
    UNDECIDED = "UNDECIDED"      # 진로 미결정형 (비교과, 진로상담, 자율 수강 분기)

```

- **공통 표준 응답 규격:** Next.js 프론트엔드와 FastAPI 백엔드 간, 혹은 내부 모듈 간 데이터 교환 시 HTTP 상태 코드와 별개로 애플리케이션 레이어에서 반환하는 최상위 표준 포맷입니다.

```json
{
  "success": true,
  "trace_id": "tx_20260714_abc123xyz",
  "data": {
    "session_id": "room_havruta_01",
    "gini_index": 0.32,
    "status": "NORMAL"
  },
  "error": null
}
```

- **비동기 이벤트 메시지 규격:** 하브루타 토론방 내 발화 불평등(지니계수 초과) 위험 탐지 시, 인메모리 스트림 스레드(Redis Pub/Sub) 및 웹소켓을 통해 실시간으로 발행/소비되는 표준 메시지 구조입니다.

```json
{
  "event_id": "evt_gini_alert_2026_001",
  "event_type": "DISCUSSION_GINI_VIOLATION",
  "timestamp": "2026-07-14T02:47:08Z",
  "payload": {
    "classroom_id": "class_seoul_03",
    "session_id": "room_havruta_01",
    "current_gini": 0.45,
    "threshold": 0.40,
    "dominant_student_id": "std_kibeom_99",
    "silent_student_ids": ["std_leemin_12", "std_sangheon_34"]
  }
}
```

- **보안 및 인증 컨텍스트 규격:** 토큰 인증(JWT 등) 성공 후 FastAPI 웹 요청 수명 주기 전반(`Depends` 주입) 및 컨트롤러, 유즈케이스 내부로 자동 전파되는 공통 유저 메타데이터 객체의 고정 구조입니다.

```python
from pydantic import BaseModel
from typing import List
from app.domain.enums import UserRole

class UserContext(BaseModel):
    """시스템 내부의 안전한 권한 제어를 위한 고정 컨텍스트 구조[cite: 2, 3]"""
    user_id: str                  # 내부 식별자 (AES-256 복호화 데이터 또는 UUID)[cite: 2]
    role: UserRole                # 상기 정의된 전역 역할 권한 상수
    classroom_id: str | None      # 소속 학급 식별자 (학생/교사 전용)[cite: 1]
    permissions: List[str]        # 세부 실행 권한 목록 (예: ["evaluation:request", "dashboard:write"])[cite: 3]
    is_authenticated: bool = True # 인증 성공 플래그
```

## 4. 글로벌 예외 처리 및 로깅 규약

### 4.1 전역 예외 상황 및 에러 코드 매핑

시스템에서 발생하는 모든 비즈니스/런타임 오류는 도메인 영역별 고유 식별 코드로 매핑하여 클라이언트와 모니터링 시스템(`PipelineComp`)에 일관되게 전달됩니다.

| **에러 코드 (Error Code)** | **HTTP 상태 코드** | **도메인 분류** | **에러 상황 설명** | **대응 정책 및 예외 처리 가이드  SAD** |
| --- | --- | --- | --- | --- |
| **`AUTH_001`** | 401 Unauthorized | 공통 / 보안 | 유효하지 않거나 만료된 JWT 토큰으로 접근 시 | 세션 만료 및 재로그인 인터랙션 유도 |
| **`HAVRUTA_401`** | 404 Not Found | 하브루타 토론 | 요청한 토론 세션 ID가 존재하지 않는 경우 | 웹소켓 연결 해제 후 메인 룸으로 리다이렉트 |
| **`DKT_301`** | 400 Bad Request | 지식 추적 | 선수과목(`Prerequisite`) 잠금 상태에서 하위 노드 응시 시 | 필수 선행 개념 학습 유도 UI 노출 |
| **`SESA_501`** | 200 OK (Holding) | 구술 검증 | 클라우드 GPT-4o API 단절 또는 타임아웃 발생 시 | **Failover 작동**: 로컬 에지(Ollama) 결과 기반 임시 판정 홀딩 후 백그라운드 재처리 큐 인입 |
| **`SYS_500`** | 500 Internal Error | 시스템 | 데이터베이스 다운 또는 예측하지 못한 런타임 크래시 | 전역 Trace ID 로깅 및 시스템 관리자 즉각 알림 트리거 |

### 4.2 전역 에러 핸들링 정책

FastAPI의 미들웨어(Middleware) 및 전역 Exception Handler를 이용하여 어떤 계층에서 예외가 던져지더라도 `3.2 공통 표준 응답 규격`과 일치하는 JSON 포맷을 보장하도록 설계합니다.

```
# 백엔드(FastAPI) 전역 에러 핸들러 및 응답 구조 예시
from fastapi import Request, status
from fastapi.responses import JSONResponse
from app.shared.observability import PipelineLogger

async def global_exception_handler(request: Request, exc: Exception):
    # 전역 가관측성 컴포넌트에서 생성된 Trace ID 추출 또는 신규 생성
    trace_id = getattr(request.state, "trace_id", "tx_unknown")

    # 내부 시스템 로그 기록 (상세 에러 추적용)
    PipelineLogger.error(f"[{trace_id}] Unhandled Exception: {str(exc)}", exc_info=exc)

    # 3.2 표준 규격에 맞춘 클라이언트 반환 데이터 래핑
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "success": False,
            "trace_id": trace_id,
            "data": None,
            "error": {
                "code": "SYS_500",
                "message": "서버 내부 오류가 발생했습니다. 잠시 후 다시 시도해주세요."
            }
        }
    )
```

### 4.3 공통 로그 포맷 및 핸들링 정책

교실 내 대규모 동시 접속 상태(`SOM` 타겟 스케일)에서도 병목 없이 로그를 수집하고 비동기 데이터 파이프라인으로 확장할 수 있도록 구조화된 JSON 로깅 서식을 강제합니다.

#### 표준 로그 포맷 (Standardized JSON Log Format)

```
{
  "timestamp": "2026-07-16T08:33:36Z",
  "level": "WARN",
  "trace_id": "tx_20260716_kibeom01",
  "component": "GiniAnalyzerComponent",
  "message": "Havruta session Gini index exceeded risk threshold.",
  "context": {
    "classroom_id": "class_seoul_03",
    "session_id": "room_havruta_01",
    "calculated_gini": 0.45,
    "action": "Triggered AI Facilitator intervention card"
  }
}
```

#### 로그 레벨별 출력 규칙 및 정책

1. **`INFO`**: 주요 비즈니스 마일스톤 도달 시 출력합니다 (예: DMSS 학습 양식 선택 시작, SESA 검증 Pass 통과 등).
2. **`WARN`**: 비즈니스 정책 상 위반 상황이나 시스템 경고 시 출력합니다 (예: 발화 불평등 지니계수 0.40 초과, 외부 AI 호출 지연 1초 돌파 등).
3. **`ERROR`**: 정상적인 서비스 제공이 불가능한 시스템적 결함 발생 시 출력합니다 (예: PostgreSQL 커넥션 풀 고갈, 클라우드 API 완전 단절로 인한 큐 인입 등).
4. **핸들링 정책**:
    - **험블 객체 격리**: 통신 라이브러리 및 하드웨어 디바이스(Ollama 로컬 에지 런타임 등)에서 발생하는 로우 레벨 로그는 비즈니스 로직 영역을 더럽히지 않도록 `infrastructure/` 계층 내 어댑터에서 1차 가공 후 `PipelineComp`로 전달합니다.
    - **비동기 로깅**: 로그 출력으로 인한 API 응답 지연이 발생하지 않도록, `shared/observability`의 로그 파이프라인은 별도의 백그라운드 논블로킹 스레드로 실행되어 영속 스토리지에 누적됩니다.

## 5. 데이터베이스 모델 및 명세

### 5.1 데이터 모델링 (DBML)

핵심 도메인 엔티티와 관계를 표현한 데이터베이스 스키마 정의입니다. 식별 가능한 학생 개인정보는 보안 규정에 따라 암호화되어 저장됩니다.

```
// 1. 학생 정보 테이블 (개인정보 암호화 대상)
Table students {
  student_id varchar [pk, note: '학생 고유 식별 ID']
  encrypted_name varchar [not null, note: 'AES-256 암호화된 학생 성명']
  classroom_id varchar [not null, note: '소속 학급 식별자']
  career_track varchar [not null, note: '진로 상태 (DECIDED / UNDECIDED)']
  target_major varchar [note: '목표 학과 (진로 결정형 전용)']
  created_at timestamp [default: `now()`]
}

// 2. 하브루타 토론 세션 테이블
Table discussion_sessions {
  session_id varchar [pk, note: '토론방 고유 식별 ID']
  classroom_id varchar [not null]
  topic_concept varchar [not null, note: '토론 주제 교과 개념 노드']
  created_at timestamp [default: `now()`]
  status varchar [note: '세션 상태 (ACTIVE / COMPLETED)']
}

// 3. 실시간 발화 로그 및 지니계수 스냅샷 테이블
Table utterance_logs {
  log_id bigserial [pk, note: '발화 로그 순번']
  session_id varchar [ref: > discussion_sessions.session_id]
  timestamp timestamp [default: `now()`, note: '30초 주기 스냅샷 시간']
  raw_utterance_data jsonb [not null, note: '학생별 누적 어절 수 매핑 데이터']
  calculated_gini float [not null, note: '연산된 지니계수 (G)']
  is_intervention_triggered boolean [default: false, note: 'AI 퍼실리테이터 개입 여부']
}

// 4. DKT 기반 지식 추적 마스터리 맵 테이블
Table knowledge_maps {
  student_id varchar [pk, ref: > students.student_id]
  node_id varchar [pk, note: '교과 성취 기준 개념 노드 ID']
  prerequisites varchar[] [note: '선수과목/선행 노드 ID 리스트']
  is_mastered boolean [default: false, note: '절대평가 통과 여부 (Lock 해제 척도)']
  updated_at timestamp
}

// 5. SESA 구술 검증 및 평가 원장 테이블
Table evaluation_ledgers {
  evaluation_id varchar [pk, note: '평가 고유 일련번호']
  student_id varchar [ref: > students.student_id]
  node_id varchar [not null]
  path_a_similarity float [note: 'Path A 로컬 에지 코사인 유사도 점수']
  path_b_correctness varchar [note: 'Path B 클라우드 논리 검증 결과 (PASS/FAIL)']
  final_status varchar [not null, note: '최종 상태 (PASS / FAIL / HOLDING)']
  failover_queued boolean [default: false, note: '백그라운드 재처리 큐 인입 여부']
  created_at timestamp [default: `now()`]
}
```

### 5.2 데이터 셋업 (Seed Data)

시스템 첫 가동 및 초기 인프라 부트스트랩 시 필수적으로 요구되는 시스템 관리 롤, 초기 테스트 계정, 그리고 공통 표준 교과 코드를 정의한 JSON 데이터 규격입니다.

```json
{
  "system_roles": [
    { "role": "STUDENT", "description": "학습 양식 선택 및 하브루타 토론 참여자" },
    { "role": "TEACHER", "description": "대시보드 실시간 모니터링 및 1:1 진로 멘토" },
    { "role": "EVALUATOR", "description": "대학 입학사정관 및 대입 선수과목 자격 검증자" }
  ],
  "initial_curriculum_nodes": [
    {
      "node_id": "MATH_CAL_01",
      "concept_name": "미적분학 - 함수의 극한",
      "prerequisites": [],
      "min_threshold": 0.75
    },
    {
      "node_id": "MATH_CAL_02",
      "concept_name": "미적분학 - 연속성과 미분가능성",
      "prerequisites": ["MATH_CAL_01"],
      "min_threshold": 0.75
    }
  ],
  "initial_users": [
    {
      "user_id": "usr_teacher_2026",
      "role": "TEACHER",
      "classroom_id": "class_seoul_03",
      "permissions": ["dashboard:read", "dashboard:write", "evaluation:override"]
    }
  ]
}
```

### 5.3 데이터 백업 정책

공교육 런타임 환경의 안정성을 보장하고, 예기치 못한 인프라 다운타임 발생 시 원장을 신속히 복구하기 위한 다중화 백업 전략입니다.

- **목표 복구 시점 (RPO)**: 최대 1시간 이내 (`RPO <= 1 Hour`).
- **목표 복구 시간 (RTO)**: 정규 수업 시간 중 장애 발생 시 30분 이내 복구 완료 (`RTO <= 30 Mins`).
- **백업 주기 및 방식**:
    - **실시간 복제(Streaming Replication)**: `ActiveDB`에서 생성되는 모든 트랜잭션 로그(WAL)는 안전 분리 영역 내 `ReplicaDB`로 실시간 비동기 미러링됩니다.
    - **증분 백업(Incremental Backup)**: 매시 정각마다 변경된 블록 단위 데이터를 안전 서브넷 내 격리 스토리지 노드로 백업합니다.
    - **풀 백업(Full Snapshot)**: 매일 야간 서비스 유휴 시간대(02:00)에 데이터베이스 전체 스냅샷을 생성합니다.
- **저장소 위치**: 외부 네트워크와 완전히 분리된 물리 격리 하위 서브넷(Private Storage Node Group) 내 암호화 볼륨.
- **보관 기간**: 3-Track 대입 전형 검증 가치 및 학생부 연동 신뢰성 보장을 위해 최종 졸업 시점까지 최소 3년간 보관 규정을 강제합니다.

### 5.4 마이그레이션 정책

공교육 플랫폼의 특성상 정규 수업 시간 중 시스템 중단은 불가능하므로, 신규 테이블 생성 및 스키마 변경 시 데이터 무결성을 검증하고 이전 버전과 호환성을 유지하기 위해 **Blue-Green 방식의 무중단 마이그레이션** 프로세스를 상태 다이어그램으로 정의합니다.

```mermaid
stateDiagram-v2
    [*] --> 스키마_변경_감지 : CI/CD 배포 파이프라인 가동
    스키마_변경_감지 --> 하위_호환성_검증 : 마이그레이션 스크립트 정적 분석

    state 하위_호환성_검증 {
        [*] --> 칼럼_추가_및_널허용 : 1단계 (기존 런타임 영향 방지)
        칼럼_추가_및_널허용 --> 데이터_이관_큐_구동 : 2단계 (구 버전을 신 버전 구조로 복제)
    }

    하위_호환성_검증 --> 격리_스테이징_반영 : 테스트 스토리지 인스턴스 반영
    격리_스테이징_반영 --> 무결성_테스트_통과 : DKT 데이터셋 매핑 및 검증 완료

    무결성_테스트_통과 --> 운영_ActiveDB_적용 : 롤링 업데이트 배포 트리거
    운영_ActiveDB_적용 --> 험블_객체_커넥터_전환 : 신규 스키마 구조로 런타임 드라이버 스위칭

    험블_객체_커넥터_전환 --> [*] : 마이그레이션 완결 및 이전 임시 칼럼 정리

    대피_및_롤백_트리거 --> 스키마_변경_감지 : 무결성 실패 시 즉각 원복 (이전 원장 스냅샷 복구)
    격리_스테이징_반영 --> 대피_및_롤백_트리거 : 오류 발생
```

## 6. API 엔드포인트 명세 (External Interface Spec)

```yaml
openapi: 3.0.0
info:
  title: 공교육 하이브루타 및 AI 온디맨드 평가 플랫폼 API
  description: Next.js 프론트엔드와 FastAPI 백엔드 간의 데이터 격벽을 보장하는 외부 인터페이스 Spec (2026 규격)
  version: 1.0.0
servers:
  - url: https://api.edu-platform.local/api/v1
    description: 가상화 인프라 노드 운영 서버
paths:
  /evaluation/sesa/verify:
    post:
      summary: SESA 엔진 이중 경로 구술 검증
      description: |
        학생이 제출한 구술 설명(STT 변환 텍스트)을 받아 로컬 에지 시맨틱 매핑(Path A)과 
        클라우드 GPT-4o 논리 구조 분석(Path B)을 이중으로 수행하여 성취도를 평가합니다.
        클라우드 인프라 장애 시 Failover 런타임이 발동되어 로컬 결과로 임시 판정 후 큐에 인입됩니다.
      operationId: verifyOralExplanation
      security:
        - BearerAuth: []
      x-auth-context-injected: true
      x-allowed-roles:
        - STUDENT
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/OralExplanationRequestDTO'
      responses:
        '200':
          description: 구술 검증 연산 완료 (정상 통과 또는 Failover 홀딩 성공)
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/GlobalStandardResponse'
        '400':
          description: 잘못된 요청 (선수과목 Lock 상태 미해제 등)
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/GlobalErrorResponse'
        '401':
          description: 인증 실패 (JWT 토큰 만료 또는 누락)
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/GlobalErrorResponse'

components:
  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
      description: '인증 및 UserContext 매핑을 위한 Bearer JWT 토큰을 입력하세요.'

  schemas:
    OralExplanationRequestDTO:
      type: object
      required:
        - student_id
        - node_id
        - text_explanation
      properties:
        student_id:
          type: string
          description: 학생 고유 식별자 (UUID 또는 식별 변환값)
          example: "std_kibeom_99"
        node_id:
          type: string
          description: 검증 대상 지식 개념 노드 ID
          example: "MATH_CAL_02"
        text_explanation:
          type: string
          description: STT를 통해 변환된 학생의 구술 설명 자연어 데이터
          example: "함수가 연속이려면 좌극한과 우극한이 같아야 하고 그 값이 함숫값과 일치해야 합니다."

    SesaResultDTO:
      type: object
      properties:
        node_id:
          type: string
          description: 검증 대상 지식 개념 노드 ID
          example: "MATH_CAL_02"
        logical_correctness:
          type: string
          enum: [PASS, FAIL, HOLDING]
          description: 최종 인지 상태 판정 결과
          example: "PASS"
        cosine_similarity_score:
          type: number
          format: float
          description: Path A 매핑 결과 코사인 유사도 점수 (임계치 0.75 기준)
          example: 0.84
        failover_triggered:
          type: boolean
          description: 클라우드 단절로 인한 로컬 홀딩 및 백그라운드 비동기 큐 인입 여부
          example: true
        updated_at:
          type: string
          format: date-time
          description: 원장 기록 및 처리 완료 시간 표준 데이터
          example: "2026-07-16T09:07:33Z"

    GlobalStandardResponse:
      type: object
      properties:
        success:
          type: boolean
          description: 비즈니스 로직 성공 여부 (성공 시 항상 true)
          example: true
        trace_id:
          type: string
          description: 가관측성(PipelineComp) 확보를 위한 전역 고유 트레이스 ID
          example: "tx_20260716_sesa_049"
        data:
          $ref: '#/components/schemas/SesaResultDTO'
        error:
          type: 'null'
          example: null

    GlobalErrorResponse:
      type: object
      properties:
        success:
          type: boolean
          example: false
        trace_id:
          type: string
          example: "tx_20260716_err_112"
        data:
          type: 'null'
          example: null
        error:
          type: object
          properties:
            code:
              type: string
              description: 전역 예외 처리 규약에 정의된 표준 도메인 에러 코드
              example: "DKT_301"
            message:
              type: string
              description: 클라이언트에 표출될 사용자 친화적 에러 메시지
              example: "필수 선수과목이 아직 마스터되지 않아 응시할 수 없습니다."
```