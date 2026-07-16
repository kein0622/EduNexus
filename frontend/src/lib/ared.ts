import type { Subject } from "./types";

// A-RED 문항 은행. 실제로는 GPT-4o가 학생 학습 상황에 맞춰 '무작위 변형 문항'을
// 합성 출제하지만, 프론트 데모에서는 개념별 시드 문항을 무작위 순서로 출제한다.

export type AredQuestion =
  | {
      id: string;
      type: "single";
      prompt: string;
      options: { text: string; correct?: boolean }[];
      points: number;
    }
  | {
      id: string;
      type: "short";
      prompt: string;
      accept: string[]; // 정규화 후 허용 정답
      points: number;
    }
  | {
      id: string;
      type: "essay";
      prompt: string;
      keywords: string[]; // 이해도 측정용 핵심 키워드 (GPT-4o 논리 분석 대체)
      hint: string;
      points: number;
    };

export interface AredConcept {
  id: string;
  subject: Subject;
  title: string;
  /** 성취율 합격 기준 (%) — 기획서 기준 40 */
  passThreshold: number;
  questions: AredQuestion[];
}

export const aredConcepts: AredConcept[] = [
  {
    id: "quad-formula",
    subject: "수학",
    title: "근의 공식 유도",
    passThreshold: 40,
    questions: [
      {
        id: "q1",
        type: "single",
        prompt: "이차방정식 ax² + bx + c = 0 (a ≠ 0)의 근의 공식은?",
        points: 20,
        options: [
          { text: "x = (−b ± √(b² − 4ac)) / 2a", correct: true },
          { text: "x = (−b ± √(b² + 4ac)) / 2a" },
          { text: "x = (b ± √(b² − 4ac)) / a" },
          { text: "x = −b / 2a" },
        ],
      },
      {
        id: "q2",
        type: "single",
        prompt: "근의 공식을 유도할 때 사용하는 핵심 변형은?",
        points: 20,
        options: [
          { text: "양변을 a로 나눈 뒤 완전제곱식으로 변형", correct: true },
          { text: "판별식을 먼저 계산" },
          { text: "이차함수 그래프의 꼭짓점을 이용" },
          { text: "인수분해로 두 일차식의 곱으로 표현" },
        ],
      },
      {
        id: "q3",
        type: "short",
        prompt: "근호 안의 식 b² − 4ac 를 무엇이라 부르는가?",
        points: 20,
        accept: ["판별식", "discriminant", "d", "판별식d"],
      },
      {
        id: "q4",
        type: "essay",
        prompt:
          "근의 공식을 완전제곱식을 이용해 유도하는 과정을 단계별로 설명하시오. (SESA 구술 검증)",
        points: 40,
        keywords: ["완전제곱", "이항", "제곱근", "2a"],
        hint: "① 양변을 a로 나눔 → ② 상수항 이항 → ③ 양변에 (b/2a)²를 더해 완전제곱식 완성 → ④ 제곱근을 취해 x에 대해 정리",
      },
    ],
  },
  {
    id: "factorization",
    subject: "수학",
    title: "인수분해",
    passThreshold: 40,
    questions: [
      {
        id: "q1",
        type: "single",
        prompt: "x² − 5x + 6 을 인수분해하면?",
        points: 30,
        options: [
          { text: "(x − 2)(x − 3)", correct: true },
          { text: "(x + 2)(x + 3)" },
          { text: "(x − 1)(x − 6)" },
          { text: "(x − 2)(x + 3)" },
        ],
      },
      {
        id: "q2",
        type: "short",
        prompt: "a² − b² 을 인수분해하면? (합차공식)",
        points: 30,
        accept: ["(a+b)(a-b)", "(a-b)(a+b)"],
      },
      {
        id: "q3",
        type: "essay",
        prompt: "공통인수를 이용한 인수분해 방법을 예를 들어 설명하시오.",
        points: 40,
        keywords: ["공통", "묶", "분배"],
        hint: "각 항의 공통인수를 찾아 밖으로 묶어내고, 분배법칙의 역과정으로 확인한다.",
      },
    ],
  },
  {
    id: "fma",
    subject: "과학",
    title: "F=ma 법칙",
    passThreshold: 40,
    questions: [
      {
        id: "q1",
        type: "single",
        prompt: "뉴턴 제2법칙 F = ma 에서 a가 의미하는 것은?",
        points: 30,
        options: [
          { text: "가속도", correct: true },
          { text: "속도" },
          { text: "운동량" },
          { text: "질량" },
        ],
      },
      {
        id: "q2",
        type: "short",
        prompt: "질량 2kg 물체에 10N의 힘이 작용할 때 가속도(m/s²)는?",
        points: 30,
        accept: ["5", "5m/s²", "5m/s^2", "5m/s2"],
      },
      {
        id: "q3",
        type: "essay",
        prompt:
          "F=ma 가 '법칙'으로 불리는 이유를 실험과 정의의 관점에서 설명하시오.",
        points: 40,
        keywords: ["비례", "가속도", "실험", "힘"],
        hint: "힘은 질량과 가속도의 곱에 비례하며, 이는 반복된 실험으로 검증된 관계이자 힘의 정량적 정의를 제공한다.",
      },
    ],
  },
];

export function getConcept(id: string): AredConcept | undefined {
  return aredConcepts.find((c) => c.id === id);
}

/** 공백 제거 + 소문자 정규화 */
export function normalize(s: string): string {
  return s.replace(/\s+/g, "").toLowerCase();
}

/** 서술형 이해도 점수: 포함된 핵심 키워드 비율 (0..1) */
export function essayCoverage(text: string, keywords: string[]): number {
  const n = normalize(text);
  if (n.length < 5) return 0; // 사실상 무응답
  const hit = keywords.filter((k) => n.includes(normalize(k))).length;
  return keywords.length ? hit / keywords.length : 0;
}

/** Fisher–Yates 셔플 (원본 불변) */
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
