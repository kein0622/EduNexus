## **1. 개요**

### **1.1 시스템 목적**

본 시스템은 국내 공교육의 학령인구 감소와 지방 소멸 위기 속에서, 기존 에듀테크가 초래한 학생 고립 및 교실 내 상호작용 소외 문제를 해결하고 '단 한 명의 학생도 놓치지 않는 맞춤형 전인 교육'을 실현하는 것을 목적으로 합니다. 입시 위주의 경쟁 구조로 인해 고사한 교실 내 인간적 상호작용을 복원하고, 오프라인 토론 수업(하브루타) 도입 시 발생하는 맥락 이탈, 잡담 변질, 외향적 학생의 발화 독점 등의 물리적·환경적 한계를 기술적으로 극복하고자 합니다.

이를 위해 본 시스템은 다음과 같은 핵심 비즈니스 문제를 해결합니다:

1. **학습 양식 다변화 및 주도권 교환**: 학생 성향에 맞춘 다중 학습 양식(DMSS)을 제공하여 학생에게 배움의 주도권을 환원합니다.
2. **소외 없는 포용적 토론 환경 구현**: 멀티에이전트 및 RAG 기반 지능형 하브루타 중재 메커니즘을 통해 실시간으로 발화 불평등(지니계수 기반 탐지)과 맥락 이탈을 중재함으로써 균등한 대화 참여를 유도합니다.
3. **신뢰 기반의 온디맨드 평가 체제 구축**: 상대평가의 압박에서 벗어나 지식 추적(DKT) 모델과 구술 검증(SESA) 엔진을 활용한 'AI 온디맨드 평가 체제(A-RED)'를 통해 공정한 절대평가 성취도를 증명하고, 이를 대학 선발 단계(TEAM)와 유기적으로 동기화합니다.
4. **교사의 본질적 역할 복원**: 기계적인 채점, 진단, 데이터 가공 등의 행정 업무를 자동화하고 직관적인 대시보드를 제공함으로써, 교사가 1:1 맞춤형 코칭 및 정서 케어 등 본질적인 '인생 멘토(High-Touch)' 역할에 집중할 수 있는 환경을 조성합니다.

### **1.2 아키텍처 설계 원칙**

1. **클린 아키텍처(Clean Architecture) 채택**: 논리 계층과 그 경계를 거시적인 관점에서만 정의하고 세부사항에 대해서는 유연하게 열어 놓아 고수준의 비즈니스 로직이 저수준의 세부 구현에 종속되지 않도록 한다.
2. **비순환 의존성 원칙(ADP) 준수**: 컴포넌트 간의 의존성 구조에 순환고리(Cycle)가 존재하지 않도록 철저히 관리하며, 의존성은 반드시 단방향으로만 흐르도록 설계한다.
3. **재사용성 및 변경 가능성 균형(CRP/REP 약우세)**: 컴포넌트 설계 시 공통 재사용 원칙(CRP)과 재사용·릴리스 등가 원칙(REP)을 고려하되, 공교육 시스템의 정책 가용성과 모듈 확장의 유연성을 확보하기 위해 두 원칙의 결합이 약우세하도록 컴포넌트 응집도를 구성한다.
4. **고수준 정책 격리 및 플러그인 아키텍처**: 자주 변경되는 세부사항(저수준: UI, DB, 외부 인프라 및 통신 프레임워크)은 시스템이 언제든 갈아 끼울 수 있는 플러그인 형태로 설계하며, 핵심 고수준 정책(도메인 엔티티, 업무 유즈케이스 규칙)은 이러한 외부 환경 변화로부터 완벽하게 격리되어 보호받아야 한다.
5. **험블 객체(Humble Object) 패턴 적용**: STT/TTS 변환 인터페이스, 웹소켓 통신 라이브러리, UI 뷰 및 LLM API 호출 클라이언트 등 테스트가 까다롭거나 물리적 장치/외부 인프라에 의존적인 영역은 비즈니스 로직을 전혀 가지지 않는 '험블 객체'로 분리하여 물리적으로 격리하고, 비즈니스 로직의 테스트 가관측성을 극대화한다.
6. **기술 독립성 유지**: 본 아키텍처 설계서는 특정 프레임워크, 데이터베이스 솔루션, 통신 라이브러리에 종속되지 않도록 철저히 추상화된 인터페이스 관점에서 서술하며, 구체적인 기술 스택 및 라이브러리 선정은 후행하는 '기술 분석 보고서'의 결정 및 구체적 매핑 플러그인에 위임한다.

## **2. 소프트웨어 계층 구조**

### **2.1 도메인 계층 (Domain Layer)**

외부 환경이나 프레임워크에 전혀 의존하지 않는 가장 순수하고 고차원적인 비즈니스 규칙과 핵심 비즈니스 개념을 포함합니다. 외부 변경으로부터 완벽하게 격리되어 보호받는 영역입니다.

- **핵심 엔티티 (Entities):**
    - `Student(학생)`, `Teacher(교사)`, `Classroom(학급)` 도메인 모델
    - `DiscussionSession(하브루타 토론 세션)`: 소그룹 식별자, 참여자 목록, 발화 로그 저장 구조 정의
    - `KnowledgeMap(지식 맵)`: DKT 모델이 추적할 개념 노드 및 선수과목(`Prerequisite`) 관계 구조
    - `EvaluationResult(평가 결과)`: SESA 구술 검증 합격 여부(`logical_correctness`) 및 가치진단 점수 원장
- **핵심 도메인 비즈니스 규칙:**
    - **지니계수 연산 공식**: 토론 참여자 간 발화 어절 분포의 평등도를 정량화하는 순수 알고리즘 공식
    
    $$
    G = \frac{\sum_{i=1}^{n} \sum_{j=1}^{n} |x_i - x_j|}{2n^2\bar{x}}
    
    $$
    
    - **코사인 유사도 매핑 정책**: 구술 검증 텍스트와 표준 개념 벡터 간의 최소 임계치(0.75) 검증 로직
    - **Prerequisite Lock 규칙**: 필수 선수과목 절대평가(성취율 40% 기준) 만족 여부에 따른 전공 지원 자격 잠금/해제 상태 제어 규칙

### **2.2 애플리케이션 계층 (Application Layer)**

PRD에서 정의된 시스템 유즈케이스 인터페이스와 업무 흐름 제어 로직을 구현합니다. 도메인 엔티티를 조작하여 실제 서비스의 비즈니스 목표를 달성하는 영역입니다.

- **비즈니스 유즈케이스 (Use Cases):**
    - `SelectLearningStyle (다중 학습 양식 선택)`: DMSS 요청에 따라 적절한 인터랙션 로그 수집을 개시하고 매체 바인딩 흐름 제어
    - `AnalyzeUtteranceGini (실시간 발화 지니계수 분석 및 위험 중재)`: 30초 주기로 누적 어절 수를 계산하고, 위험 역치(0.40) 초과 시 퍼실리테이터 개입 및 교사 대시보드 경고 알림 트라이거 제어
    - `RequestOnDemandEvaluation (AI 온디맨드 평가 출제)`: DKT 개념 지도를 조회하여 선수 노드 마스터 여부를 검증하고 동적 변형 문항 세트 조합 흐름 조율
    - `VerifyOralExplanation (SESA 엔진 이중 경로 검증)`: 구술 입력 데이터를 받아 Path A(시맨틱 매핑)와 Path B(논리 구조 분석) 유즈케이스를 순차적/병렬적 실행하고, 최종 통과 시 DKT 노드를 마스터로 갱신하는 워크플로우 제어
    - `RecommendCareerPath (다차원 진단 기반 진로/과목 추천)`: 진단 검사 결과에 따라 진로 결정형/미결정형 분기 흐름을 수행하고 플래너 자동 연계 제어

### **2.3 어댑터 계층 (Interface Adapters)**

외부 세계(UI, DB, 외부 API)의 데이터 형식과 내부 도메인/애플리케이션에 최적화된 데이터 형식 간의 변환을 담당하는 중재자 영역입니다.

- **컨트롤러 및 프레젠터 (Controllers & Presenters):**
    - `DashboardController / DashboardPresenter`: 내부 지니계수 위험 알림이나 시험 요청 신호를 교사용 실시간 대시보드 디스플레이 포맷으로 변환 및 역변환
    - `EvaluationController`: 학생의 A-RED 응시 요청 및 구술 음성/텍스트 입력을 내부 유즈케이스 매개변수로 매핑
- **게이트웨이 인터페이스 (Gateways):**
    - `DatabaseGateway`: 데이터베이스에 의존하지 않는 순수한 CRUD 인터페이스 (예: `saveEvaluationLedger()`, `loadKnowledgeMap()`)
    - `LLMServiceClientGateway`: 대화 분석 및 코사인 유사도 연산을 추상화하여 내부 비즈니스 로직과 연결하는 어댑터 인터페이스
    - `EducationNetworkGateway`: NEIS/KERIS 연동 규제를 준수하기 위한 학습데이터셋 인덱싱 인터페이스

### **2.4 프레임워크 및 드라이버 계층 (Frameworks & Drivers)**

시스템의 가장 바깥쪽 껍데기 영역으로, 언제든 플러그인처럼 갈아 끼울 수 있는 구체적인 기술 스택의 '인터페이스 요건'만을 서술합니다. 비즈니스 로직을 전혀 가지지 않는 험블 객체들이 배치되는 영역입니다.

- **사용자 인터페이스 및 웹 엔진 요건 (UI & Web Engine):**
    - 반응형 웹 디바이스 환경에서 지연 없이 학습 맵 및 실시간 하브루타 중재 윈도우를 렌더링할 수 있는 프론트엔드 엔진 인터페이스 요구사항
    - 지니계수 위험 경고 및 시험 응시 알림을 1초 미만의 지연 시간으로 실시간 푸시할 수 있는 웹소켓/SSE 통신 드라이버 요건
- **데이터베이스 및 파일 시스템 인터페이스 요건 (DB & File System):**
    - 향후 교육공학적 연구 및 파이프라인 확장을 위해 표준화된 API 형태로 대화 로그 및 데이터 스키마를 영구 누적할 수 있는 관계형/비관계형 스토리지 드라이버 요건
    - 학생 개인정보(이름, 학번 등)의 AES-256 암호화 저장 및 전구간 TLS 1.3 전송 보안 프로토콜 규격 요건
- **외부 인프라 및 AI 연산 디바이스 인터페이스 요건 (AI Platforms):**
    - 네트워크 단절 상황에서도 SESA 엔진 Path A 연산을 1.5초 이내에 수행할 수 있도록 지원하는 로컬 에지 연산 장치(Ollama 가속 환경) 가동 인터페이스
    - 클라우드 거대언어모델 엔드포인트 호출을 처리하고, 네트워크 타임아웃이나 처리량 제한 오류 발생 시 백그라운드 큐를 통해 재검증 채점을 유연하게 처리하는 Failover 드라이버 요건

## **3. 컴포넌트 구조도 및 의존성 규칙**

### **3.1 컴포넌트 명세**

#### **3.1.1 공통/공유 컴포넌트 분리 기준**

- **공통 폐쇄 원칙(CCP) 적용**: 시스템 내에서 동일한 시점에, 동일한 규제나 비즈니스 이유로 변경되는 공통 기능들은 독립된 공유 컴포넌트로 분리합니다. 일반 유즈케이스 컴포넌트들이 이를 하향식으로 의존함으로써 중복을 제거하고 변경 전파를 최소화합니다.
- **핵심 공유 컴포넌트**:
    - `Shared:Security & Encryption`: COPPA 규제 및 개인정보 보전 규정에 따라 학생 데이터 암호화(AES-256, TLS 1.3)를 전담하는 컴포넌트.
    - `Shared:DataObservability & Pipeline`: 포스트그레스큐엘(PostgreSQL) 데이터 에이전트에 영구 누적되는 대화 로그 및 진단 스키마를 표준화된 API 형태로 파이프라인 확장·제공하는 컴포넌트.

#### **3.1.2 유즈케이스 컴포넌트**

- **단일 책임 원칙(SRP) 적용**: 한 비즈니스 유즈케이스 당 하나의 컴포넌트를 정의하여 결합도를 낮추고 독립적 배포 및 유연 장착(LangGraph 아키텍처 등과 호환)이 가능하게 합니다. 각 컴포넌트는 내부 상태가 변경되지 않는 최대한 불변 컴포넌트 형태로 추상화됩니다.
- **주요 컴포넌트**:
    - `DMSSComponent`: 학습 양식 다변화 인터랙션 로그 수집 및 매체 매칭 담당.
    - `GiniAnalyzerComponent`: 30초 주기 누적 어절 분석 및 위험 임계치 중재 담당.
    - `A-REDEngineComponent`: DKT 개념 지도 기반 무작위 변형 문항 실시간 조합 담당.
    - `SESAValidationComponent`: 이중 경로(Dual-Path) 검증 알고리즘 흐름 및 임시 판정 홀딩(Failover) 담당.
    - `DashboardSyncComponent`: 지니계수 위험 신호 및 시험 요청을 웹소켓(SSE)으로 실시간 전달 전담.
    - `PrerequisiteRegistryComponent`: 전공학과별 선수과목 관리 및 대입 원장 지원 자격 잠금 제어 담당.

### **3.2 의존성 맵 (Dependency Map)**

의존성의 방향은 항상 저차원(외부 프레임워크/어댑터) $\rightarrow$ 고차원(내부 도메인/업무 규칙)으로만 향하며, 컴포넌트 간 순환 고리가 존재하지 않도록 설계되었습니다. 컴포넌트 간 결합도를 낮추기 위해 추상 인터페이스 경계를 의존하도록 합니다.

```mermaid
flowchart TD
    %% [계층 정의 및 스타일 - 구체적 제품명 배제]
    subgraph Frameworks_Drivers [Frameworks & Drivers Layer - 저차원 세부 인프라]
        direction LR
        ResponsiveUI[Responsive Web UI Client Engine]
        NetworkStreamDriver[Realtime Push / Network Stream Driver]
        LocalEdgeAI[Local Edge AI Acceleration Driver]
        CloudRemoteAI[Cloud Remote AI Inference Connector]
        PersistentStorage[(Encrypted Relational/Non-Relational Storage)]
    end

    subgraph Interface_Adapters [Interface Adapters Layer]
        direction LR
        DashboardController[Dashboard Controller]
        EvaluationPresenter[Evaluation Presenter]
        DatabaseGateway[Database Gateway Interface]
        AIInferenceGateway[AI Inference Gateway Interface]
    end

    subgraph Application_Layer [Application UseCase Layer]
        direction TB
        DMSSComponent[DMSS Component]
        GiniAnalyzerComponent[Gini Analyzer Component]
        A-REDEngineComponent[A-RED Engine Component]
        SESAValidationComponent[SESA Validation Component]
        DashboardSyncComponent[Dashboard Sync Component]
        PrerequisiteRegistryComponent[Prerequisite Registry Component]
    end

    subgraph Domain_Layer [Domain Layer - 고차원 핵심 정책]
        direction TB
        GiniFormula[Gini Equation Rule]
        CosineSimilarity[Cosine Similarity Matcher]
        PrerequisiteLockRule[Prerequisite Lock Rule]
        CoreEntities[Core Entities: Student/Log/KnowledgeMap]
    end

    subgraph Shared_Components [Shared Components - 공통 폐쇄 원칙]
        direction LR
        CryptoComp[Shared: Security & Encryption]
        PipelineComp[Shared: Data Observability]
    end

    %% [의존성 흐름 - 오타 제거 및 인터페이스 명칭 통일]
    ResponsiveUI --> DashboardController
    NetworkStreamDriver --> DashboardSyncComponent
    PersistentStorage --> DatabaseGateway
    LocalEdgeAI --> AIInferenceGateway
    CloudRemoteAI --> AIInferenceGateway

    DashboardController --> DashboardSyncComponent
    EvaluationPresenter --> SESAValidationComponent
    DatabaseGateway --> Application_Layer
    AIInferenceGateway --> SESAValidationComponent

    %% [애플리케이션 -> 도메인 의존]
    DMSSComponent --> CoreEntities
    GiniAnalyzerComponent --> GiniFormula
    GiniAnalyzerComponent --> CoreEntities
    A-REDEngineComponent --> CoreEntities
    SESAValidationComponent --> CosineSimilarity
    SESAValidationComponent --> CoreEntities
    PrerequisiteRegistryComponent --> PrerequisiteLockRule
    PrerequisiteRegistryComponent --> CoreEntities

    %% [공통 컴포넌트에 대한 하향식 의존]
    Application_Layer --> CryptoComp
    Application_Layer --> PipelineComp
    Interface_Adapters --> CryptoComp
    Frameworks_Drivers --> CryptoComp

    style Domain_Layer fill:#f9f,stroke:#333,stroke-width:2px
    style Application_Layer fill:#bbf,stroke:#333,stroke-width:1px
    style Interface_Adapters fill:#ddf,stroke:#333,stroke-width:1px
    style Shared_Components fill:#ff9,stroke:#333,stroke-width:1px
```

### **3.3 데이터 변환(Mapping) 전략**

계층 간 경계를 통과할 때 고차원 도메인이 저차원의 데이터 구조나 외부 세부사항(데이터베이스 스키마, UI 렌더링 포맷 등)에 의해 오염되는 것을 원천 차단하기 위해 **격리 격벽 매핑 전략**을 채택합니다.

1. **DTO(Data Transfer Object)와 엔티티(Entity)의 분리**:
    - 프레임워크 레이어와 어댑터 레이어 사이, 또는 외부 API 응답 데이터는 전용 DTO 객체(예: `SesaEvaluationResponseDTO`, `GiniAlertStreamDTO`)를 사용하여 통신합니다.
    - 애플리케이션 계층 내부로 진입할 때 어댑터가 DTO의 필드들을 바인딩하여 순수한 도메인 엔티티(`EvaluationResult`, `DiscussionSession`) 및 도메인 데이터 구조로 변환하여 넘겨줍니다.
2. **양방향 매퍼(Data Mapper) 아키텍처**:
    - 데이터베이스 게이트웨이 구현체는 데이터베이스 테이블 스키마에 최적화된 ORM 엔티티나 로우(Row) 데이터를 도메인 엔티티와 일절 공유하지 않습니다.
    - `UserDORepository`와 같은 영속성 어댑터 내부에서 `toDomain()` 및 `toPersistence()` 매핑 함수를 독립적으로 수행하여, DB 구조가 변경되어도 내부 핵심 도메인과 비즈니스 유즈케이스 컴포넌트에는 전파되지 않는 구조를 보장합니다.
3. **불변성(Immutability) 유지**:
    - 계층 간 전달되는 모든 데이터 구조(DTO 및 엔티티)는 조회 및 연산 과정에서 부수 효과(Side-Effect)를 방지하기 위해 생성 후 변경이 불가능한 '불변 객체' 형태로 전송 및 통제됩니다.

## **4. 시스템 유즈 케이스**

### **4.1 액터 (Actors)**

PRD 문서 및 사용자 스토리를 기반으로 시스템과 상호작용하는 핵심 주체를 정의합니다.

- **학생 (Learner)**: 다중 학습 양식을 활용하고 토론에 참여하며, AI 온디맨드 평가를 통해 성취도를 증명하는 학습 주체입니다.
- **교사 (Teacher)**: 실시간 모니터링 대시보드를 기반으로 학급 진행 상황 및 알림을 확인하고, 1:1 맞춤형 코칭과 정서 기반 진로 상담을 수행하는 조력 주체입니다.
- **시스템 오케스트레이터 (System Orchestrator)**: 하브루타 토론 주기 연산, 지식 상태 추적 및 이중 경로 검증 등 백그라운드 업무 규칙을 총괄하는 내부 핵심 자동화 주체입니다.
- **입학사정관 및 교육 당국 (External Evaluator)**: 대입 원장 및 전공별 필수 선수과목 잠금 상태를 검증하고 최종 선발 풀을 관리하는 외부 행정 주체입니다.

### **4.2 목표 (Goals)**

- **학생**: 최적의 학습 양식으로 지식을 습득하고, 소외 없는 포용적 토론을 경험하며, 주도적으로 구술 성취 검증을 통과하는 것.
- **교사**: 기계적 행정 업무에서 해방되어 대시보드 데이터를 바탕으로 실시간 오프라인 중재 및 1:1 맞춤형 진로 멘토링에 집중하는 것.
- **시스템**: 학습 전 과정을 데이터 가관측성 파이프라인으로 누적하고, 대학 선발 단계까지 위변조 없는 신뢰 가치를 보증하는 것.

### **4.3 시나리오 (Scenarios)**

#### **4.3.1 시나리오 A: 교과 토론 연계 및 실시간 하브루타 중재 (지니계수 위험 및 중재)**

토론 세션 중 30초 주기로 발화 평등성을 계산하여 위험 역치 초과 시 퍼실리테이터 컴포넌트가 개입하고 교사 대시보드에 실시간 경고를 전송하는 흐름입니다.

```mermaid
sequenceDiagram
    autonumber
    actor 학생 as Student
    participant UI as Responsive Web UI
    participant GiniComp as GiniAnalyzerComponent
    participant SyncComp as DashboardSyncComponent
    participant Core as Core Entities
    actor 교사 as Teacher

    학생->>UI: 토론 발화 데이터 입력 (STT 스트림)
    UI->>GiniComp: 실시간 자연어 텍스트 로그 전달
    Note over GiniComp: 30초 주기 타이머 작동
    GiniComp->>Core: 누적 발화 데이터 조회 및 업데이트
    GiniComp->>GiniComp: 지니계수 공식 연산 (G 산출)

    alt 지니계수 G > 0.40 (발화 불평등 위험 탐지)
        GiniComp->>SyncComp: 위험 상태 알림 트리거
        SyncComp->>UI: [교사 화면] 실시간 웹소켓/SSE 위험 팝업 전송
        UI-->>교사: 붉은색 시각적 경고 및 모둠 번호 표출
        GiniComp->>SyncComp: 퍼실리테이터 중재 카드 요청
        SyncComp->>UI: [학생 화면] 독점자 발언 잠금 및 소극적 학생 힌트 카드 부양
        UI-->>학생: RAG 기반 팩트 힌트 및 반론 가이드 노출
    else 지니계수 G <= 0.40 (정상 평등 분배)
        GiniComp->>Core: 정상 로그 및 상태 원장 기록
    end
```

#### **4.3.2 시나리오 B: AI 온디맨드 평가 및 이중 경로 검증 (SESA 결함 허용 Failover 포함)**

학생이 준비된 시점에 시험을 요청하고 구술 검증을 수행하는 흐름으로, 외부 클라우드 인공지능 엔드포인트 단절 시 로컬 에지 결과를 기반으로 결과를 홀딩하는 예외 처리 로직을 포함합니다.

```mermaid
sequenceDiagram
    autonumber
    actor 학생 as Student
    participant UI as Responsive Web UI
    participant AREDEngine as A-REDEngineComponent
    participant SESAComp as SESAValidationComponent
    participant AIGateway as AIInferenceGateway
    participant Storage as DatabaseGateway

    학생->>UI: AI 온디맨드 시험 응시 요청 (A-RED)
    UI->>AREDEngine: 응시 요청 신호 전달
    AREDEngine->>Storage: DKT 지식 지도 조회 (선수과목 통과 검증)
    Storage-->>AREDEngine: is_mastered = TRUE 검증 완료
    AREDEngine->>AREDEngine: 동적 변형 평가 문항 실시간 무작위 조합
    AREDEngine->>UI: 평가 문항 세트 화면 출력
    학생->>UI: 구술 논리 설명 입력 완료 (구술 녹음 데이터)
    UI->>SESAComp: 구술 검증 데이터 전송 ($T_{expl}$)

    Note over SESAComp: Dual-Path 이중 경로 검증 개시
    SESAComp->>AIGateway: Path A 요청 (로컬 에지 시맨틱 매핑)
    AIGateway-->>SESAComp: 코사인 유사도 결과 반환 (임계치 0.75 검증)

    rect rgb(240, 240, 240)
        Note over SESAComp, AIGateway: [예외 처리] Path B 클라우드 인프라 호출
        SESAComp->>AIGateway: Path B 요청 (원격 AI JSON 분석)

        alt 클라우드 API 호출 성공
            AIGateway-->>SESAComp: logical_correctness ("PASS"/"FAIL") 반환
        else 클라우드 네트워크 단절 또는 타임아웃 발생 (Failover)
            AIGateway-->>SESAComp: 네트워크 타임아웃 에러 응답
            SESAComp->>SESAComp: 에러 인터럽트 방지 및 시스템 홀딩 작동
            SESAComp->>SESAComp: Path A 결과 및 이전 DKT 마스터리 데이터를 기반으로 임시 판정
            Note over SESAComp: 백그라운드 재처리 큐(Queue)에 예약 등록 후 작업 이관
        end
    end

    SESAComp->>Storage: 최종 성취도 평가 원장 및 지식 맵 노드 업데이트
    Storage-->>UI: 최종 결과 반환 및 전공 학과 잠금 해제 상태 반영
    UI-->>학생: 합격/불합격 및 개인 플래너 업데이트 화면 출력
```

## **5. 인프라 및 네트워크 구성**

### **5.1 추상화된 인프라 배치 구성도 (Infrastructure Deployment View)**

본 시스템은 정규 수업 시간 내 99.99% 이상의 고가용성을 보장하고 동시 접속 인프라 병목을 방지하기 위해 가상화 분산 노드 아키텍처를 채택합니다. 클라이언트 엔진과 비즈니스 논리 컴포넌트, 그리고 데이터 연산 인프라는 네트워크 경계 영역(DMZ)과 내부 안전 영역으로 분리 배치됩니다.

```mermaid
flowchart TB
    %% [네트워크 가상화 노드 및 영역 정의]
    subgraph Client_Hardware_Node [클라이언트 엔드포인트 단말 인프라]
        EdgeUI[Edge Responsive UI Engine]
        EdgeLocalAI[Local Edge AI Inference Runtime]
    end

    subgraph External_Network_Edge [외부 연동 네트워크 인프라]
        direction LR
        RemoteCloudAI[External Remote Cloud AI Pipeline Engine]
        PublicEducationNetwork[National Education Data Open API Gateway]
    end

    subgraph Enterprise_DMZ_Node [논리적 네트워크 경계 영역 : DMZ]
        LoadBalancer[Dynamic Ingress Traffic Load Balancer]
        StaticCDN[Edge Cache Static Delivery Node]
    end

    subgraph Enterprise_Private_Zone [안전 분리 네트워크 내부 영역]
        subgraph Compute_Orchestration_Cluster [분산 가상화 독립 어플리케이션 노드 그룹]
            AppNode1[Application Runtime Cluster - Instance 1]
            AppNode2[Application Runtime Cluster - Instance 2]
        end

        subgraph Distributed_Storage_Cluster [데이터 영속성 보장 클러스터]
            ActiveDB[(Primary Encrypted Persistence Storage)]
            ReplicaDB[(Replica Read-Only Data Storage)]
        end
    end

    %% [네트워크 통신 토폴로지 구조 연결]
    EdgeUI <-->|HTTPS / 전구간 TLS 1.3 암호화| LoadBalancer
    EdgeUI <-->|Realtime Web Event Protocol / Latency < 1s| LoadBalancer
    StaticCDN -.->|정적 리소스 지연 시간 최소화 캐싱| EdgeUI

    LoadBalancer -->|네트워크 트래픽 부하 분산| AppNode1
    LoadBalancer -->|네트워크 트래픽 부하 분산| AppNode2

    %% [내부 컴포넌트 간 통신 구조]
    AppNode1 <-->|추상 인터페이스 게이트웨이 호출| RemoteCloudAI
    AppNode1 <-->|동기/비동기 인덱싱 규제 준수 연동| PublicEducationNetwork
    AppNode2 -->|로컬 가속 연산 오프로딩 요청| EdgeLocalAI

    %% [스토리지 복제 및 이중화 구조]
    AppNode1 -->|영구 쓰기 원장 반영| ActiveDB
    AppNode2 -->|읽기 전용 로그 및 진단 조회| ReplicaDB
    ActiveDB ===|실시간 데이터 미러링 및 비동기 복제| ReplicaDB

    %% [스타일 시각화 구성]
    style Client_Hardware_Node fill:#fff,stroke:#333,stroke-width:1px
    style Enterprise_DMZ_Node fill:#ffe6cc,stroke:#d79b00,stroke-width:1px
    style Enterprise_Private_Zone fill:#dae8fc,stroke:#6c8ebf,stroke-width:2px
    style Compute_Orchestration_Cluster fill:#d5e8d4,stroke:#82b366,stroke-width:1px
```

### **5.2 추상화된 의존성 주입 (Dependency Injection) 메커니즘**

설계 원칙에서 명시한 "특정 프레임워크나 데이터베이스, 라이브러리에 핵심 정책이 종속되지 않아야 한다"를 실제 구현 레이어에서 보장하기 위해 인프라 실행 시점에 의존성 주입 메커니즘을 구동합니다.

1. **인프라 부트스트랩(Bootstrap) 단계 격리**:
    - 애플리케이션 유즈케이스 계층은 오직 어댑터 계층이 추상화한 인터페이스(`DatabaseGateway`, `AIInferenceGateway`)만을 바라봅니다.
    - 가상화 인프라 노드가 구동되는 실행(Runtime) 초기화 시점에, 외부 환경 변수 설정에 따라 구체적인 플러그인 드라이버 객체(예: 구체적인 SQL 스토리지 커넥터 험블 객체, 특정 상용 LLM 클라이언트 험블 객체)를 생성합니다.
    - 생성된 플러그인 험블 객체를 비즈니스 어플리케이션 컴포넌트의 생성자 매개변수로 주입(Constructor Injection)하여 결합도를 느슨하게 유지합니다.
2. **기술 스택 교체의 플러그인화**:
    - 이 메커니즘을 통해 향후 기술 분석 보고서의 결정에 따라 클라우드 인공지능 엔드포인트를 타사 제품군으로 전면 교체하거나, 스토리지 솔루션을 변경하더라도 비즈니스 런타임의 수정 없이 인프라 주입 설정 코드(Configuration)의 드라이버 클래스 지정만 변경하여 대응합니다.

### **5.3 비기능 요구사항 충족을 위한 구조적 토대**

- **성능 및 지연 시간 제약 충족**: 클라이언트의 데이터가 로드 밸런서 및 분산 가상화 독립 어플리케이션 노드로 전달될 때, 지니계수 위험 알림은 영속성 디스크 쓰기 연산과 별개의 독립된 인메모리 스트림 스레드 파이프라인으로 처리되어 교사 대시보드 전달 지연 시간을 1초 미만으로 제어합니다.
- **가용성 및 무중단 운영 보장**: 공교육 정규 수업 시간 동안 시스템 가동율 99.99%를 수렴하기 위해, 어플리케이션 노드 그룹은 2개 이상의 독립된 가상화 인스턴스로 복제 가동(Active-Active Redundancy)되며, 디바이스의 데이터베이스 또한 영속성 스토리지 복제본(Primary-Replica)을 분리 구축하여 장애 발생 시 즉각 대처(Failover)합니다.
- **보안 및 규제 준수 구조**: COPPA 개정안 및 교육청 데이터 보안 규제를 충족하기 위해, 학생 식별 정보가 저장되는 데이터베이스는 전구간 저장 데이터 암호화(Storage-at-Rest Encryption) 처리가 기본 강제되는 격리 하위 서브넷 네트워크 노드 군에 영구 배치됩니다.
- **결함 허용성 보장**: 외부 원격 AI 커넥터의 통신 실패 상황이 감지될 경우, 애플리케이션 노드는 에러를 전파하지 않고 클라이언트 단말 인프라의 `Local Edge AI Inference Runtime` 결과물로 인지 상태를 1차 채점 홀딩한 뒤, 내부 비동기 대기 큐(Storage Queue)에 작업을 인입하여 네트워크 회복 시 안정적인 백그라운드 재처리를 완수하는 물리적 복원력을 확보합니다.

## **2. 시스템 아키텍처 다이어그램**

본 플랫폼은 해커톤 현장의 제한된 로컬 하드웨어(GPU VRAM 8GB) 환경 내에서 실시간 트래픽, 대용량 데이터베이스 연산, AI 멀티에이전트 구동을 안정적으로 소화해야 합니다. 자원 부족으로 인한 시스템 저하 및 크래시를 원천 차단하기 위해, 연산 성격과 부하에 따라 물리 구조를 영리하게 분리한 **“역할 분담형(디커플링) 하이브리드 아키텍처”**를 채택했습니다.

https://viewer.diagrams.net/?border=0&tags=%7B%7D&lightbox=1&highlight=0000ff&edit=_blank&layers=1&nav=1&dark=auto#G1h66w6nJvnqktov-2whrnl2rKodruAngw

- **사용자 화면 (프론트엔드): 부하 원천 차단 및 P2P 통신**
화면 렌더링과 애니메이션 처리를 학생/교사 단말기(노트북, 태블릿)로 완전히 넘겨 서버의 자원 부담을 제로화했습니다. 특히 학생 간 실시간 화상 토론은 서버를 거치지 않고 브라우저 간 직접 영상을 주고받는 **WebRTC P2P 기술**을 활용하여 서버의 네트워크 트래픽 부하를 근본적으로 방지했습니다.
- **코어 시스템 (백엔드): 로컬과 클라우드의 영리한 분업**
복잡한 에이전트 판단과 제어는 클라우드 AI(OpenAI GPT-4o)로 빠르게 위임하고, 로컬 서버에서는 가벼운 언어 모델(Ollama)을 통해 필수적인 데이터 변환(임베딩) 연산만 담당하게 하여 GPU 메모리를 최적화했습니다.
- **데이터 저장소 (하이브리드 스토리지): 저장 병목 현상 해결**
데이터베이스의 처리 속도가 느려지는 것을 막기 위해, 시스템의 가벼운 상태와 주소값(포인터)은 메인 DB(PostgreSQL)에 기록하고, 부하가 큰 대용량 대화 원본 로그는 가벼운 고속 임시 저장소(Redis)로 실시간 격리 저장하는 이원화 구조를 구축했습니다.
- **데이터 기반의 교육 시너지 (High-Tech ➔ High-Touch)**
시스템이 조용히 수집한 정밀한 학습 데이터(지식 맵 점수, 발화 평등 지수 등)를 교사용 관제 대시보드에 실시간으로 보고하면(High-Tech), 인간 교사는 이 직관적인 데이터를 바탕으로 학생과 깊이 있는 1:1 맞춤형 진로 상담 및 정서 케어(High-Touch)에 집중할 수 있도록 설계했습니다.
- 시스템 아키텍처 mermaid
    
    ```mermaid
    graph TD
        %% ==========================================
        %% 1. 네트워크 및 물리적 영역 (subgraph) 정의
        %% ==========================================
        subgraph Frontend_LAN ["Wi-Fi 영역 (Next.js 15 단말기 계층)"]
            StudA["학생용 App A"]
            StudB["학생용 App B"]
            Teacher["교사용 Dashboard / Client"]
        end
    
        subgraph Predator_Host ["Predator Host / FastAPI 백엔드 엔지니어링"]
            Gateway["Gateway / Server / Signaling"]
            Orchestrator["Orchestrator (LangGraph)"]
            
            Gateway -->|2. 내부 라우팅: 대화 데이터 전달| Orchestrator
        end
    
        subgraph AI_Inference ["AI Inference Engines"]
            Ollama["Ollama Engine (BGE-M3)"]
            OpenAI["OpenAI (GPT-4o)"]
        end
    
        subgraph Storage_Layer ["Hybrid DB Layer (성능 최적화 구조)"]
            Postgres[("Postgres <br> (State & Index Pointer)")]
            Redis[("Redis <br> (Heavy Chat Log Offload)")]
        end
    
        %% ==========================================
        %% 2. 데이터 흐름 및 프로토콜 표준화 명세
        %% ==========================================
        
        %% [미디어 채널] 학생 간 실시간 음성/영상 인터랙션
        StudA <==> |WebRTC P2P 음성, 영상 하브루타| StudB
    
        %% [단방향 실선 축] 학생 ➔ 게이트웨이: 실시간 텍스트 데이터 파이프라인
        StudA --> |1. 대화 STT, 서술 텍스트 스트리밍| Gateway
        StudB --> |1. 대화 STT, 서술 텍스트 스트리밍| Gateway
    
        %% [양방향 점선 축] 학생 ↔ 게이트웨이: 비동기 HTTP 요청 및 실시간 수신
        StudA <-.-> |AI 피드백 / HTTP 일반 요청| Gateway
        StudB <-.-> |AI 피드백 / HTTP 일반 요청| Gateway
    
        %% [양방향 점선 축] 교사용 관제 회선
        Gateway <-.-> |실시간 관제 데이터 / HTTP 요청| Teacher
    
        %% [코어 ➔ AI 추론 인터페이스 축]
        Orchestrator --> |서술 텍스트 전달| Ollama
        Orchestrator <-.-> |AI 피드백 / 대화 데이터 연동| OpenAI
    
        %% [하이브리드 스토리지 라우팅 축] 
        Orchestrator --> |포인터 & 세션 상태 저장| Postgres
        Orchestrator --> |무거운 대화 원본 로그 격리| Redis
    
        %% [데이터 무결성 링크] Postgres 포인터가 Redis 로그 원본을 참조
        Postgres -.-> |Index Pointer Link| Redis
    ```
    

## **3. 시퀸스 다이어그램**

### 3.1. 수학/과학 구술 검증 및 학습 상태 업데이트 흐름

학생이 수학/과학 문제를 풀고 말로 설명한 구술 데이터가 시스템 내부에서 로컬 AI와 클라우드 AI를 거쳐 어떻게 이중으로 검증되고 지식 맵에 반영되는지 보여주는 흐름입니다.

https://viewer.diagrams.net/?border=0&tags=%7B%7D&lightbox=1&highlight=0000ff&edit=_blank&layers=1&nav=1&dark=auto#G1W4dtipANY3glzCdxXCK0VciMviHi4j5p

- **이중 관문 병렬 검증 (`par` 구조):** 학생이 제출한 구술 설명 텍스트는 게이트웨이를 거쳐 두 가지 경로로 동시에 검증됩니다.
    - **경로 A (로컬 에지 연산):** 로컬 Ollama 모델을 통해 텍스트를 고차원 벡터로 변환한 뒤, 메인 DB에 저장된 정답 벡터와 코사인 유사도(기준점 0.75 이상)를 비교하여 개념적 일치성을 검증합니다.
    - **경로 B (클라우드 논리 분석):** 클라우드 OpenAI(GPT-4o)로 데이터를 보내 오개념 여부와 논리적 완결성을 프롬프트 기반으로 정밀 분석합니다.
- **무중단 상태 반영:** 두 가지 검증을 모두 통과(`Both PASS`)하면, 메인 DB의 마스터리 테이블을 업데이트하여 학생의 화면에 정답 노드를 즉시 녹색으로 활성화합니다. 이 과정은 데이터가 가벼우므로 별도의 격리 없이 메인 DB에 즉시 기록됩니다.

### 3.2. 하브루타 실시간 대화 및 메모리 격리 저장 흐름

국어/영어/사회 토론 수업 중 실시간으로 쌓이는 엄청난 양의 웹소켓 대화 데이터를 시스템 다운 없이 안정적으로 격리하여 저장하는 흐름입니다.

https://viewer.diagrams.net/?border=0&tags=%7B%7D&lightbox=1&highlight=0000ff&edit=_blank&layers=1&nav=1&dark=auto#G1gU6Fl0lo6w21Iz2X0BdEpq9-5rAoEDqQ

- **웹소켓 스트리밍 및 턴 업데이트:** 학생이 화상 토론 중 발화하는 모든 STT(음성 인식) 데이터는 웹소켓 인터페이스를 통해 실시간으로 백엔드(LangGraph)로 전달되어 대화 흐름을 업데이트합니다.
- **대용량 데이터의 영리한 격리 (오프로드):** 실시간 대화가 계속 누적되어 전체 데이터(State)가 무거워지면 저장 오케스트레이터가 발동합니다.
    - 무거운 대화 원본 로그는 고속 메모리 저장소인 **Redis**로 실시간 격리 저장됩니다.
    - Redis는 데이터를 안전하게 보관한 뒤 가벼운 주소표(UUID 기반 포인터 식별자)만 반환합니다.
- **디스크 쓰기 부하 최적화:** 메인 DB(PostgreSQL)에는 묵직한 텍스트 원본 대신 Redis가 돌려준 가벼운 주소표 스트링만 기록합니다. 이를 통해 데이터베이스가 무거워져 시스템이 느려지는 현상을 근본적으로 방지하고 실시간 동기화 상태를 매끄럽게 유지합니다.

- [수학/과학 자습용] SESA 구술 검증 및 DKT 갱신 흐름 mermaid
    
    ```mermaid
    sequenceDiagram
        autonumber
        actor Student as 학생 단말기 (Next.js)
        participant API as 백엔드 게이트웨이 (FastAPI)
        participant Graph as SESA 검증 엔진 (LangGraph)
        participant DB as 메인 DB (PostgreSQL + pgvector)
        participant Ollama as 로컬 에지 (BGE-M3)
        participant Cloud as 클라우드 AI (GPT-4o)
    
        Note over Student, Cloud: 수학/과학 문제 풀이 후 단발성 개념 검증 (SESA)
        Student->>API: SESA 구술 텍스트 제출 (T_expl) [HTTP POST]
        API->>Graph: SESA 검증 그래프 트리거
        
        par Path A: 로컬 에지 시맨틱 매핑
            Graph->>Ollama: T_expl 임베딩 요청
            Ollama-->>Graph: 1024차원 벡터 반환 (E_expl)
            Graph->>DB: 정답 벡터 (E_concept) 조회 및 코사인 유사도 연산
            DB-->>Graph: 유사도 합격 여부 반환 (>= 0.75)
        and Path B: 클라우드 논리 완결성 분석
            Graph->>Cloud: T_expl 및 오개념 판정 프롬프트 송신
            Cloud-->>Graph: JSON 반환 (logical_correctness: "PASS")
        end
    
        Graph->>Graph: 이원화 조건 합치 판정 (Both PASS)
        
        %% 묵직한 오프로드 없이, 곧바로 메인 DB의 마스터리 상태만 갱신
        Graph->>DB: DKT_MASTERY 테이블 업데이트 (is_mastered = TRUE)
        Graph-->>API: 검증 패스 및 마스터리 결과 반환
        API-->>Student: 결과 응답 ➔ Next.js 지식 노드 녹색 활성화
    ```
    
- [국어/영어/사회 수업용] 하브루타 실시간 대화 및 상태 오프로드 mermaid
    
    ```mermaid
    sequenceDiagram
        autonumber
        actor Student as 학생 단말기 (Next.js)
        participant API as 백엔드 게이트웨이 (FastAPI)
        participant Graph as 하브루타 오케스트레이터 (LangGraph)
        participant Redis as 임시 캐시 (Redis)
        participant DB as 메인 DB (PostgreSQL)
    
        Note over Student, DB: 국/영/사 토론 중 무거운 실시간 대화 로그 격리 (주기적 실행)
        Student->>API: 실시간 토론 발화 스트리밍 [WebSocket]
        API->>Graph: 랭그래프 실시간 대화 턴(Turn) 업데이트
        
        Note over Graph, Redis: 대화가 누적되어 State가 무거워진 시점 (체크포인트 트리거)
        Graph->>Redis: 누적된 대용량 대화 원본 로그 격리 저장
        Redis-->>Graph: 포인터 식별자 반환 (__ptr__:redis:state:UUID)
        
        %% 가벼운 포인터 주소만 메인 DB에 기록하여 Write Amplification 방지
        Graph->>DB: checkpoints 테이블에 포인터 주소만 기입
        Graph-->>API: 상태 저장 완료 알림
        API-->>Student: 실시간 동기화 상태 유지
    ```
    

## **4. 개발환경 및 인프라**

### **4.1. 작업 구조 및 개발 환경**

- **단일 저장소(Monorepo) 중심의 팀원 간 싱크 일치:** 백엔드와 프론트엔드를 하나의 최상위 저장소(`edunexus-v`)에서 통합 관리합니다. 해커톤 현장에서 흔히 발생하는 "파트 간 코드 버전이 안 맞아 프로그램이 안 켜지는 배포 사고"를 원천 차단합니다.
- **프로젝트 통합을 통한 중복 개발 제로화:** 교사용 대시보드와 학생용 앱의 화면 구조가 완전히 다르지만, 프로젝트를 굳이 2개로 쪼개지 않고 단일 `frontend` 폴더 안에서 주소창 영역만 나누어 격리 가동합니다. 덕분에 버튼, 입력창 같은 공통 디자인 요소(shadcn/ui)와 백엔드 통신용 클라이언트 코드를 복사·붙여넣기 없이 그대로 100% 공유하여 개발 속도를 2배 이상 끌어올립니다.
- **스마트 변경 감지 기반의 고속 자동 검증 (Git CI 연계):** 코드를 합칠 때(Push / PR), GitHub Actions 자동화 봇이 프로젝트 내부의 **어느 폴더가 수정되었는지 실시간으로 선별 감지**합니다.
    - 백엔드 코드가 바뀌면 백엔드 문법 및 테스트(Ruff Linter / Pytest)만 실행합니다.
    - 프론트엔드가 바뀌면 화면 빌드 정합성(TypeScript / Next.js Build)만 선별적으로 검증합니다.
    이처럼 불필요한 전체 재빌드 시간을 아껴줌으로써, 분초를 다투는 해커톤 현장에서 코드 검증 피드백을 단 몇 분 만에 받고 안전하게 코드를 병합할 수 있는 가드레일을 구축했습니다.

```mermaid
graph TD
    classDef dir fill:#edf2f7,stroke:#4a5568,stroke-width:2px;
    classDef file fill:#fff,stroke:#cbd5e0,stroke-width:1px;

    Root["📂 edunexus-v (Root)"]:::dir
    
    %% Root Files
    Root --> dcm["📄 docker-compose.yml <br/>: 로컬 가동 및 시연용"]:::file
    Root --> env["📄 .env <br/>: 로컬 개발 환경 변수"]:::file
    
    %% GitHub
    Root --> GH["📂 .github"]:::dir
    GH --> GHW["📂 workflows"]:::dir
    GHW --> ci["📄 ci.yml <br/>: OpenAPI 스펙 검증 CI"]:::file

    %% Backend
    Root --> BE["📂 backend"]:::dir
    BE --> bedf["📄 Dockerfile <br/>: Alpine 백엔드 이미지"]:::file
    BE --> bepj["📄 pyproject.toml <br/>: Poetry 의존성"]:::file
    BE --> bemig["📂 migrations <br/>: 스키마 자동 마이그레이션 이력"]:::file
    
    BE --> APP["📂 app"]:::dir
    APP --> appmain["📄 main.py <br/>: API 진입점"]:::file
    
    APP --> CORE["📂 core <br/>: config, database, security"]:::dir
    APP --> MOD["📂 models <br/>: domain.py (SQLAlchemy DDL)"]:::dir
    APP --> SCH["📂 schemas <br/>: request, response, signaling"]:::dir
    APP --> REP["📂 repositories <br/>: base.py (pgvector CRUD)"]:::dir
    APP --> SER["📂 services <br/>: evaluation, math_engine"]:::dir
    APP --> API["📂 api <br/>: v1 (endpoints, websockets)"]:::dir
    APP --> AGE["📂 agents <br/>: graph, state, nodes, checkpointer"]:::dir

    %% Frontend
    Root --> FE["📂 frontend"]:::dir
    FE --> fedf["📄 Dockerfile <br/>: Node 기반 빌드 명세"]:::file
    FE --> fepj["📄 package.json <br/>: 의존성 관리 대장"]:::file
    FE --> feoa["📄 openapi-spec.json <br/>: OpenAPI 스키마 락"]:::file
    
    FE --> SRC["📂 src"]:::dir
    SRC --> SAPP["📂 app <br/>: URL 세그먼트 App Router"]:::dir
    SRC --> SCOM["📂 components <br/>: ui, features (shadcn/ui, SESA)"]:::dir
    SRC --> SLIB["📂 lib <br/>: api.ts (hey-api 통신 클라이언트)"]:::dir
```

### **4.2. 인프라 컨테이너 구성 및 구동 환경 (로컬 가동)**

```mermaid
graph TD
    classDef infra fill:#f7fafc,stroke:#4a5568,stroke-width:2px;
    classDef app fill:#fff,stroke:#cbd5e0,stroke-width:1px;
    classDef gpu fill:#f0fff4,stroke:#38a169,stroke-width:2px;
    classDef vol fill:#edf2f7,stroke:#718096,stroke-width:1px,stroke-dasharray: 5 5;
    classDef net fill:#fffaf0,stroke:#dd6b20,stroke-width:1px;

    subgraph Docker_Network ["Docker Compose 가상 네트워크 브릿지"]
        %% 서비스 컨테이너
        DB[("🗄️ PostgreSQL (db)<br/>port: 5432")]:::infra
        Redis[("⚡ Redis (redis)<br/>port: 6379")]:::infra
        Ollama["🤖 Ollama Engine (ollama)<br/>port: 11434"]:::gpu
        Backend["⚙️ FastAPI (backend)<br/>port: 8000"]:::app
        Frontend["🌐 Next.js 15 (frontend)<br/>port: 3000"]:::app
    end
		
		class Docker_Network net;
		
    %% 영속성 볼륨
    V_db["📦 postgres_data 볼륨"]:::vol
    V_rd["📦 redis_data 볼륨"]:::vol
    V_ol["📦 ollama_data 볼륨"]:::vol

    %% 볼륨 마운트 관계
    DB --- V_db
    Redis --- V_rd
    Ollama --- V_ol

    %% 의존성 및 통신 흐름 (Docker Compose 제어 구조 포함)
    Backend -- "1) depends_on: service_healthy (5초 주기 검증)" --> DB
    Backend -- "2) depends_on: service_healthy (5초 주기 검증)" --> Redis
    Backend -- "OLLAMA_HOST 환경변수 통신" --> Ollama
    Frontend -- "depends_on / BACKEND_API_URL 연동" --> Backend

    %% GPU 가속 특이사항 주석
    style Ollama stroke:#38a169,stroke-width:2px
    %% AI Hint: Docker Compose Deploy Resources 명세 (RTX 4060 GPU 단일 할당 및 하드웨어 가속 주입)
```

- **가상 네트워크 브릿지 격리:** 모든 컨테이너는 Docker Compose가 생성한 내부 가상 네트워크망 안에서 묶여서 기동됩니다. 외부 해킹 위협으로부터 안전하며, 컨테이너끼리는 IP 주소 대신 서비스 이름(`db`, `redis`, `ollama`)만으로 고속 내부 통신이 가능합니다.
- **헬스체크 기반의 안전한 순차 구동 (depends_on):** 백엔드 앱이 켜질 때 DB나 레디스 커넥션 준비가 안 되어 서버가 폭발하는 현상을 방지합니다. 도커 컴포즈가 **5초 주기**로 PostgreSQL과 Redis의 건강 상태를 체크하여 완전히 준비가 완료된 순간, 백엔드 서버를 안전하게 순차 기동합니다.
- **데이터 보존을 위한 독립 볼륨 분리:** 컨테이너가 멈추거나 재시작되더라도 해커톤 시연용 학생 정보, 지식 맵 상태 데이터, 토론 로그가 증발하지 않도록 호스트 PC의 디스크 공간에 독립 볼륨(`postgres_data`, `redis_data`)을 마운트하여 데이터를 안전하게 영속화합니다.
- **로컬 LLM을 위한 GPU 가속 패스스루:** Ollama 컨테이너가 로컬 그래픽카드(RTX 4060)의 능력을 100% 쓸 수 있도록 도커 내부로 엔비디아 드라이버 카파빌리티(`capabilities: [gpu]`)를 직접 주입하여 벡터 연산 속도를 대폭 끌어올립니다.

## **5. 핵심 기능 설계**

### **5.1. 데이터베이스**

핵심 데이터 구조는 기본 학생 정보(`STUDENT_MASTER`)를 중심으로 **진로 트랙, AI 오개념 진단, AI 벡터 임베딩, 실시간 토론 상태 데이터**가 유기적인 1:N(일대다) 관계로 얽혀 유기적으로 작동하도록 설계되었습니다.

```mermaid
erDiagram
    %% ==========================================
    %% 1:N 관계 정의 (Crow's Foot)
    %% ==========================================
    STUDENT_MASTER ||--o{ CAREER_ROADMAP : "has"
    STUDENT_MASTER ||--o{ ARED_TEST_LOG : "generates"
    STUDENT_MASTER ||--o{ STUDENT_EMBEDDING : "has"
    STUDENT_MASTER ||--o{ DKT_MASTERY : "tracks"
    STUDENT_MASTER ||--o{ GROUNDING_STATE : "participates"

    %% ==========================================
    %% 테이블 속성
    %% ==========================================
    STUDENT_MASTER {
        string student_id PK "%% String(20) %%"
        string name "%% String(10), nullable=False %%"
        int grade "%% Integer, nullable=False %%"
        string track_status "%% String(20), default='LOCKED' %%"
    }

    CAREER_ROADMAP {
        int roadmap_id PK "%% Integer, autoincrement=True %%"
        string student_id FK "%% String(20), ForeignKey('student_master.student_id', ondelete='CASCADE'), nullable=False %%"
        string career_type "%% String(15), nullable=False %%"
        string target_path "%% String(30), nullable=True %%"
        float pci_score "%% Float, default=0.0 %%"
        float vac_score "%% Float, default=0.0 %%"
        float gmss_score "%% Float, default=0.0 %%"
    }

    ARED_TEST_LOG {
        int test_id PK "%% Integer, autoincrement=True %%"
        string student_id FK "%% String(20), ForeignKey('student_master.student_id', ondelete='CASCADE'), nullable=False %%"
        string concept_node "%% String(30), nullable=False %%"
        float score "%% Float, nullable=False %%"
        boolean is_passed "%% Boolean, default=False %%"
        datetime timestamp "%% DateTime, default=datetime.utcnow %%"
    }

    STUDENT_EMBEDDING {
        int embedding_id PK "%% Integer, autoincrement=True %%"
        string student_id FK "%% String(20), ForeignKey('student_master.student_id', ondelete='CASCADE'), nullable=False %%"
        string concept_node "%% String(30), nullable=False %%"
        string raw_text "%% String, nullable=False %%"
        vector embedding "%% Vector(1024), nullable=False, HNSW Index(m=16, ef_construction=64, vector_cosine_ops) %%"
    }

    DKT_MASTERY {
        int mastery_id PK "%% Integer, autoincrement=True %%"
        string student_id FK "%% String(20), ForeignKey('student_master.student_id', ondelete='CASCADE'), nullable=False %%"
        string concept_node "%% String(30), nullable=False %%"
        boolean is_mastered "%% Boolean, default=False %%"
        datetime last_updated "%% DateTime, default=datetime.utcnow, onupdate=datetime.utcnow %%"
    }

    GROUNDING_STATE {
        int grounding_id PK "%% Integer, autoincrement=True %%"
        string room_id "%% String(20), nullable=False %%"
        string student_id FK "%% String(20), ForeignKey('student_master.student_id', ondelete='CASCADE'), nullable=False %%"
        string reflective_summary "%% String, nullable=False %%"
        boolean a_approved "%% Boolean, default=False %%"
    }
```

- **학생 마스터 정보 (`STUDENT_MASTER`)**
    - 플랫폼에 접속하는 모든 학생의 고유 식별자(`student_id`), 학년, 이름 등을 관리하는 중심 테이블입니다.
    - `track_status` 속성을 통해 학생이 현재 진로 트랙에 접근 가능한 상태인지(`LOCKED` / `UNLOCKED`) 실시간 제어합니다.
- **진로 로드맵 지수 관리 (`CAREER_ROADMAP`)**
    - 학생이 선택한 희망 전공과 진로 타입을 관리합니다.
    - 기획 및 수식 연산 서비스에서 산출되는 핵심 3대 정량 지수인 **PCI(필수과목 이수 지수), VAC(가치 지향 얼라인먼트 지수), GMSS(그릿-메타인지 시너지 점수)**가 이곳에 실시간 업데이트되어 교사용 대시보드의 시각화 차트로 상향 보고됩니다.
- **무작위 평가 이력 (`ARED_TEST_LOG`)**
    - 수학/과학 교과에서 온디맨드로 발급되는 무작위 절대평가(`A-RED`)의 응시 이력과 정답률 점수, 관문 통과 여부(`is_passed`)를 기록하여 학생의 종단적 학업 성취 추이를 추적합니다.
- **고성능 지식 맵 인덱싱 (`STUDENT_EMBEDDING` & `DKT_MASTERY`)**
    - **AI 벡터 저장소 체계:** 학생이 구술한 서술형 텍스트(`raw_text`)를 로컬 AI 모델을 통해 1024차원의 고차원 벡터값(`vector embedding`)으로 가공하여 직접 저장합니다. 대용량 벡터 검색 속도를 혁신적으로 끌어올리기 위해 **HNSW 인덱스 알고리즘**을 결합해 정밀한 시맨틱 채점 기반을 다집니다.
    - **실시간 성취도 추적:** 구술 및 절대평가 결과를 바탕으로 개념 노드별 최종 마스터 여부(`is_mastered`)를 실시간 업데이트하여 프론트엔드의 시각화 지식 노드 맵과 즉각 동기화합니다.
- **토론 합의 및 승인 상태 (`GROUNDING_STATE`)**
    - 하브루타 토론 진행 중 AI 퍼실리테이터가 정제해 준 발언 요약본(`reflective_summary`)을 관리하고, 참여 학생들의 상호 승인 여부(`a_approved`)를 영속화하여 실시간 웹소켓 세션이 끊어지더라도 토론의 상태가 안전하게 보존되도록 가이드합니다.

### **5.2. 대용량 데이터 격리 저장소 (체크포인터)**

#### (1) AI 상태 보존 및 데이터 격리 클래스 구조 (클래스 다이어그램)

- **추상 클래스 상속**
    - 대화 상태를 기록하는 AI 프레임워크(LangGraph)의 내장 기본 뼈대 클래스를 상속받아 개발했습니다. 덕분에 기존 프레임워크의 규격을 깨지 않으면서도, 우리 플랫폼에 꼭 필요한 **대용량 데이터 분리 저장 기능**을 우아하게 확장 적용할 수 있습니다.