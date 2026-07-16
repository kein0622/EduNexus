// 진로 큐레이션 데이터.
// 기획서 유스케이스: 희망 진로 결정형/미결정형 분기 → (미결정형) 5영역 가치 진단
// → 고교학점제 연계 필수 선수과목 큐레이션 → 희망 과목 수강 신청.

export type AreaId = "analyze" | "create" | "social" | "tech" | "lead";

export interface ValueArea {
  id: AreaId;
  title: string;
  color: string;
}

export const valueAreas: ValueArea[] = [
  { id: "analyze", title: "탐구·분석", color: "#6366f1" },
  { id: "create", title: "창작·표현", color: "#ec4899" },
  { id: "social", title: "사회·소통", color: "#0ea5e9" },
  { id: "tech", title: "실용·기술", color: "#10b981" },
  { id: "lead", title: "리더십·기획", color: "#f59e0b" },
];

export type SubjectStatus = "done" | "progress" | "todo";

export interface RequiredSubject {
  name: string;
  status: SubjectStatus;
  note: string;
}

export interface CareerField {
  id: string;
  title: string;
  tagline: string;
  areas: AreaId[];
  subjects: RequiredSubject[];
}

export const careerFields: CareerField[] = [
  {
    id: "ai",
    title: "인공지능·데이터 개발자",
    tagline: "데이터로 문제를 해결하는 AI 엔지니어",
    areas: ["analyze", "tech"],
    subjects: [
      { name: "미적분", status: "done", note: "머신러닝 최적화의 기초" },
      { name: "확률과 통계", status: "progress", note: "데이터 분석 필수" },
      { name: "정보 (프로그래밍)", status: "progress", note: "구현 역량" },
      { name: "인공지능 수학", status: "todo", note: "행렬·벡터 심화" },
      { name: "인공지능 기초", status: "todo", note: "핵심 전공 선수" },
    ],
  },
  {
    id: "math",
    title: "수학자·연구자",
    tagline: "추상적 구조를 탐구하는 연구자",
    areas: ["analyze"],
    subjects: [
      { name: "미적분", status: "done", note: "해석학의 토대" },
      { name: "기하", status: "todo", note: "공간 추론" },
      { name: "확률과 통계", status: "progress", note: "확률론 입문" },
      { name: "수학과제 탐구", status: "todo", note: "연구 방법론" },
    ],
  },
  {
    id: "writer",
    title: "작가·콘텐츠 창작자",
    tagline: "언어로 세계를 짓는 창작자",
    areas: ["create", "social"],
    subjects: [
      { name: "문학", status: "progress", note: "서사 구조 이해" },
      { name: "화법과 작문", status: "done", note: "표현·설득 역량" },
      { name: "언어와 매체", status: "todo", note: "매체 리터러시" },
      { name: "고전 읽기", status: "todo", note: "인문 깊이" },
    ],
  },
  {
    id: "chef",
    title: "셰프·요식 창업가",
    tagline: "맛과 경영을 결합하는 실전가",
    areas: ["tech", "create"],
    subjects: [
      { name: "화학", status: "progress", note: "조리 과학의 원리" },
      { name: "생명과학", status: "todo", note: "식품·영양" },
      { name: "기술·가정", status: "done", note: "실습 기초" },
      { name: "창업 일반", status: "todo", note: "요식 경영" },
    ],
  },
  {
    id: "leader",
    title: "사회·정책 기획가",
    tagline: "제도를 설계하는 사회 리더",
    areas: ["social", "lead"],
    subjects: [
      { name: "정치와 법", status: "todo", note: "제도 이해" },
      { name: "사회·문화", status: "progress", note: "사회 구조 분석" },
      { name: "화법과 작문", status: "done", note: "설득·기획서" },
      { name: "경제", status: "todo", note: "정책 효과 분석" },
    ],
  },
];

export interface DiagnosisItem {
  id: string;
  areaId: AreaId;
  statement: string;
}

// 5영역 가치 진단 (전체 40종 중 대표 문항)
export const diagnosisItems: DiagnosisItem[] = [
  { id: "d1", areaId: "analyze", statement: "복잡한 문제의 원인을 파고들어 분석하는 것을 좋아한다." },
  { id: "d2", areaId: "analyze", statement: "데이터나 실험 결과에서 규칙을 찾는 것이 즐겁다." },
  { id: "d3", areaId: "analyze", statement: "새로운 이론이나 개념을 깊이 이해하고 싶다." },
  { id: "d4", areaId: "create", statement: "글·그림·음악 등으로 나를 표현하는 것이 즐겁다." },
  { id: "d5", areaId: "create", statement: "남들과 다른 새로운 아이디어를 자주 떠올린다." },
  { id: "d6", areaId: "create", statement: "무언가를 직접 만들고 디자인하는 것을 좋아한다." },
  { id: "d7", areaId: "social", statement: "다른 사람의 이야기를 듣고 돕는 것에서 보람을 느낀다." },
  { id: "d8", areaId: "social", statement: "토론에서 내 생각을 설득력 있게 전달한다." },
  { id: "d9", areaId: "social", statement: "팀에서 사람들과 협력하는 것이 편하다." },
  { id: "d10", areaId: "tech", statement: "손으로 직접 조작하고 만드는 활동을 좋아한다." },
  { id: "d11", areaId: "tech", statement: "기계·도구·요리 등 실용 기술을 익히는 것이 즐겁다." },
  { id: "d12", areaId: "tech", statement: "배운 것을 실제로 적용해보는 것을 선호한다." },
  { id: "d13", areaId: "lead", statement: "모임이나 프로젝트를 주도적으로 이끄는 편이다." },
  { id: "d14", areaId: "lead", statement: "목표를 세우고 계획을 짜서 실행하는 것을 좋아한다." },
  { id: "d15", areaId: "lead", statement: "새로운 일을 기획하고 사람들을 모으는 데 관심이 있다." },
];

export const AGREEMENT = [
  { value: 0, label: "전혀" },
  { value: 1, label: "아니다" },
  { value: 2, label: "그렇다" },
  { value: 3, label: "매우" },
];

/** 영역별 점수(0..1) 계산 */
export function areaScores(
  answers: Record<string, number>,
): Record<AreaId, number> {
  const result = {} as Record<AreaId, number>;
  for (const area of valueAreas) {
    const items = diagnosisItems.filter((d) => d.areaId === area.id);
    const max = items.length * 3;
    const sum = items.reduce((s, d) => s + (answers[d.id] ?? 0), 0);
    result[area.id] = max ? sum / max : 0;
  }
  return result;
}

/** 진단 점수 기반으로 진로 분야를 매칭도 순으로 정렬 */
export function recommendFields(
  scores: Record<AreaId, number>,
): { field: CareerField; match: number }[] {
  return careerFields
    .map((field) => {
      const match =
        field.areas.reduce((s, a) => s + scores[a], 0) / field.areas.length;
      return { field, match };
    })
    .sort((a, b) => b.match - a.match);
}

export function getField(id: string): CareerField | undefined {
  return careerFields.find((f) => f.id === id);
}
