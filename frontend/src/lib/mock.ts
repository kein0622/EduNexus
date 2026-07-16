import type {
  HavrutaRoom,
  KnowledgeNode,
  Student,
  StudentDetail,
  Subject,
} from "./types";

export const SUBJECTS: Subject[] = ["국어", "영어", "수학", "과학", "사회"];

function statusFor(mastery: number, locked = false): KnowledgeNode["status"] {
  if (locked) return "locked";
  if (mastery >= 0.8) return "mastered";
  if (mastery >= 0.45) return "learning";
  return "struggling";
}

// A 수학 knowledge graph — the flagship DKT visualization.
const raw: Array<
  Omit<KnowledgeNode, "status"> & { locked?: boolean }
> = [
  {
    id: "m-int",
    subject: "수학",
    title: "정수와 유리수",
    mastery: 0.94,
    prerequisites: [],
    summary: "수 체계의 기초. 사칙연산과 절댓값.",
    required: true,
  },
  {
    id: "m-poly",
    subject: "수학",
    title: "다항식의 연산",
    mastery: 0.88,
    prerequisites: ["m-int"],
    summary: "곱셈 공식과 인수분해의 토대.",
    required: true,
  },
  {
    id: "m-factor",
    subject: "수학",
    title: "인수분해",
    mastery: 0.71,
    prerequisites: ["m-poly"],
    summary: "공통인수·완전제곱식·합차공식.",
  },
  {
    id: "m-eq",
    subject: "수학",
    title: "이차방정식",
    mastery: 0.52,
    prerequisites: ["m-factor"],
    summary: "인수분해와 근의 공식을 이용한 풀이.",
    required: true,
  },
  {
    id: "m-quad-formula",
    subject: "수학",
    title: "근의 공식 유도",
    mastery: 0.33,
    prerequisites: ["m-eq"],
    summary: "완전제곱식 변형으로 근의 공식을 직접 유도 (SESA 구술 검증 대상).",
  },
  {
    id: "m-func",
    subject: "수학",
    title: "이차함수와 그래프",
    mastery: 0.28,
    prerequisites: ["m-eq"],
    summary: "포물선의 꼭짓점·축·최댓값/최솟값.",
  },
  {
    id: "m-discriminant",
    subject: "수학",
    title: "판별식",
    mastery: 0.0,
    prerequisites: ["m-quad-formula", "m-func"],
    locked: true,
    summary: "근의 개수와 그래프 교점의 관계.",
  },
];

export const knowledgeNodes: KnowledgeNode[] = raw.map((n) => ({
  ...n,
  status: statusFor(n.mastery, n.locked),
}));

export const students: Student[] = [
  {
    id: "s-01",
    name: "정민서",
    grade: "고2",
    classroom: "3반",
    avatarColor: "#6366f1",
    focus: ["수학", "과학"],
    progress: 0.62,
    grit: 78,
    alert: "근의 공식 SESA 구술 검증 2회 실패 — 개입 권장",
  },
  {
    id: "s-02",
    name: "한지우",
    grade: "고2",
    classroom: "3반",
    avatarColor: "#0ea5e9",
    focus: ["국어", "사회"],
    progress: 0.81,
    grit: 91,
  },
  {
    id: "s-03",
    name: "오세훈",
    grade: "고2",
    classroom: "3반",
    avatarColor: "#10b981",
    focus: ["수학", "영어"],
    progress: 0.44,
    grit: 55,
    alert: "하브루타 발화 참여도 하위 10% — 지니계수 개입 누적 3회",
  },
  {
    id: "s-04",
    name: "배유나",
    grade: "고2",
    classroom: "3반",
    avatarColor: "#f59e0b",
    focus: ["과학", "수학"],
    progress: 0.73,
    grit: 84,
  },
  {
    id: "s-05",
    name: "권도윤",
    grade: "고2",
    classroom: "3반",
    avatarColor: "#f43f5e",
    focus: ["사회", "국어"],
    progress: 0.35,
    grit: 47,
    alert: "3일간 자율학습 미접속",
  },
];

// Rich per-student detail shown on the teacher's student detail page.
export const studentDetails: Record<string, StudentDetail> = {
  "s-01": {
    attendanceRate: 0.97,
    subjectProgress: [
      { subject: "수학", progress: 0.52, recentTopic: "이차방정식 · 근의 공식 유도" },
      { subject: "과학", progress: 0.68, recentTopic: "물리 F=ma 2D 시뮬레이션" },
      { subject: "국어", progress: 0.4, recentTopic: "비문학 뉴스 리터러시" },
      { subject: "영어", progress: 0.55, recentTopic: "공항 상황 역할극" },
    ],
    assignments: [
      {
        id: "a1",
        title: "이차방정식 워크시트",
        subject: "수학",
        due: "2026-07-07",
        status: "graded",
        score: 82,
        max: 100,
      },
      {
        id: "a2",
        title: "F=ma 시뮬레이션 실험 보고서",
        subject: "과학",
        due: "2026-07-09",
        status: "submitted",
      },
      {
        id: "a3",
        title: "뉴스 리터러시 요약문",
        subject: "국어",
        due: "2026-07-06",
        status: "missing",
      },
    ],
    exams: [
      {
        id: "e1",
        title: "인수분해 A-RED",
        subject: "수학",
        date: "2026-06-30",
        achievement: 71,
        passed: true,
      },
      {
        id: "e2",
        title: "근의 공식 유도 A-RED",
        subject: "수학",
        date: "2026-07-10",
        achievement: 33,
        passed: false,
      },
      {
        id: "e3",
        title: "F=ma 법칙 A-RED",
        subject: "과학",
        date: "2026-07-08",
        achievement: 66,
        passed: true,
      },
    ],
    counseling: [
      {
        id: "c1",
        date: "2026-07-10",
        kind: "학습",
        teacher: "김선생",
        note: "근의 공식 유도 SESA 구술 2회 실패. 완전제곱식 변형 단계에서 개념 설명을 어려워함. 1:1 보충 학습 및 재응시 지도 필요.",
      },
      {
        id: "c2",
        date: "2026-06-28",
        kind: "진로",
        teacher: "김선생",
        note: "수학·과학 흥미도 높음. 이공계(데이터/AI) 진로 탐색 권유, 관련 심화 과목 큐레이션 안내.",
      },
    ],
  },
  "s-02": {
    attendanceRate: 1.0,
    subjectProgress: [
      { subject: "국어", progress: 0.88, recentTopic: "비문학 상호 승인형 요약" },
      { subject: "사회", progress: 0.79, recentTopic: "트롤리 딜레마 찬반 토의" },
      { subject: "영어", progress: 0.62, recentTopic: "식당 상황 역할극" },
    ],
    assignments: [
      {
        id: "a1",
        title: "뉴스 리터러시 요약문",
        subject: "국어",
        due: "2026-07-06",
        status: "graded",
        score: 95,
        max: 100,
      },
      {
        id: "a2",
        title: "정의론 에세이",
        subject: "사회",
        due: "2026-07-09",
        status: "submitted",
      },
    ],
    exams: [
      {
        id: "e1",
        title: "뉴스 리터러시 A-RED",
        subject: "국어",
        date: "2026-07-05",
        achievement: 92,
        passed: true,
      },
      {
        id: "e2",
        title: "정의론 A-RED",
        subject: "사회",
        date: "2026-07-11",
        achievement: 84,
        passed: true,
      },
    ],
    counseling: [
      {
        id: "c1",
        date: "2026-07-02",
        kind: "진로",
        teacher: "김선생",
        note: "토론 주도력과 글쓰기 역량 우수. 인문·사회 계열 진로 및 리더십 활동 추천.",
      },
    ],
  },
  "s-03": {
    attendanceRate: 0.92,
    subjectProgress: [
      { subject: "수학", progress: 0.48, recentTopic: "인수분해" },
      { subject: "영어", progress: 0.5, recentTopic: "공항 상황 역할극" },
      { subject: "사회", progress: 0.44, recentTopic: "트롤리 딜레마 토의" },
    ],
    assignments: [
      {
        id: "a1",
        title: "인수분해 워크시트",
        subject: "수학",
        due: "2026-07-07",
        status: "late",
        score: 60,
        max: 100,
      },
      {
        id: "a2",
        title: "정의론 에세이",
        subject: "사회",
        due: "2026-07-09",
        status: "missing",
      },
    ],
    exams: [
      {
        id: "e1",
        title: "인수분해 A-RED",
        subject: "수학",
        date: "2026-07-08",
        achievement: 45,
        passed: true,
      },
    ],
    counseling: [
      {
        id: "c1",
        date: "2026-07-11",
        kind: "정서",
        teacher: "김선생",
        note: "하브루타 토론에서 발화 참여도 하위 10%. 지니계수 AI 개입 누적 3회. 소극적 성향 — 소그룹부터 발언 자신감 회복 지도 필요.",
      },
      {
        id: "c2",
        date: "2026-06-25",
        kind: "생활",
        teacher: "김선생",
        note: "지각 잦음. 자율학습 시간 관리 습관 형성 상담.",
      },
    ],
  },
  "s-04": {
    attendanceRate: 0.98,
    subjectProgress: [
      { subject: "과학", progress: 0.77, recentTopic: "물리 F=ma 시뮬레이션" },
      { subject: "수학", progress: 0.69, recentTopic: "이차함수와 그래프" },
    ],
    assignments: [
      {
        id: "a1",
        title: "F=ma 시뮬레이션 실험 보고서",
        subject: "과학",
        due: "2026-07-09",
        status: "graded",
        score: 90,
        max: 100,
      },
      {
        id: "a2",
        title: "이차함수 그래프 과제",
        subject: "수학",
        due: "2026-07-10",
        status: "submitted",
      },
    ],
    exams: [
      {
        id: "e1",
        title: "F=ma 법칙 A-RED",
        subject: "과학",
        date: "2026-07-08",
        achievement: 88,
        passed: true,
      },
      {
        id: "e2",
        title: "이차방정식 A-RED",
        subject: "수학",
        date: "2026-07-06",
        achievement: 74,
        passed: true,
      },
    ],
    counseling: [
      {
        id: "c1",
        date: "2026-07-01",
        kind: "진로",
        teacher: "김선생",
        note: "과학 실험 설계에 강점. 자연계열 연구 진로 탐색 및 심화 실험 동아리 연계 권유.",
      },
    ],
  },
  "s-05": {
    attendanceRate: 0.81,
    subjectProgress: [
      { subject: "사회", progress: 0.38, recentTopic: "트롤리 딜레마 토의" },
      { subject: "국어", progress: 0.33, recentTopic: "비문학 뉴스 리터러시" },
    ],
    assignments: [
      {
        id: "a1",
        title: "정의론 에세이",
        subject: "사회",
        due: "2026-07-09",
        status: "missing",
      },
      {
        id: "a2",
        title: "뉴스 리터러시 요약문",
        subject: "국어",
        due: "2026-07-06",
        status: "missing",
      },
    ],
    exams: [],
    counseling: [
      {
        id: "c1",
        date: "2026-07-12",
        kind: "생활",
        teacher: "김선생",
        note: "최근 3일간 자율학습 미접속. 학습 동기 저하 우려 — 보호자 연계 상담 및 학습 플래너 재설정 필요.",
      },
    ],
  },
};

export function getStudent(id: string): Student | undefined {
  return students.find((s) => s.id === id);
}

export function getStudentDetail(id: string): StudentDetail | undefined {
  return studentDetails[id];
}

export const havrutaRooms: HavrutaRoom[] = [
  {
    id: "hv-justice",
    topic: "'정의란 무엇인가' — 트롤리 딜레마 찬반 토론",
    subject: "사회",
    capacity: 4,
    status: "live",
    participants: [
      { id: "p-self", name: "나 (김현중)", speakingSeconds: 142, isSelf: true },
      { id: "p-2", name: "한지우", speakingSeconds: 318 },
      { id: "p-3", name: "오세훈", speakingSeconds: 41 },
      { id: "p-4", name: "배유나", speakingSeconds: 205 },
    ],
  },
  {
    id: "hv-news",
    topic: "국어 비문학 — 뉴스 리터러시: AI 요약의 신뢰도",
    subject: "국어",
    capacity: 4,
    status: "waiting",
    participants: [
      { id: "p-self", name: "나 (김현중)", speakingSeconds: 0, isSelf: true },
    ],
  },
  {
    id: "hv-fma",
    topic: "과학 — F=ma는 왜 '법칙'인가? 실험 vs 정의 논쟁",
    subject: "과학",
    capacity: 3,
    status: "waiting",
    participants: [],
  },
];

export function getRoom(id: string): HavrutaRoom | undefined {
  return havrutaRooms.find((r) => r.id === id);
}
