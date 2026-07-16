"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ClipboardCheck,
  Shuffle,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Network,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  aredConcepts,
  getConcept,
  normalize,
  essayCoverage,
  shuffle,
  type AredConcept,
  type AredQuestion,
} from "@/lib/ared";

type Stage = "intro" | "quiz" | "result";

interface Answer {
  single?: number; // index into prepared options
  short?: string;
  essay?: string;
}

// prepared question keeps single-choice options in a shuffled order
type Prepared =
  | (Extract<AredQuestion, { type: "single" }> & {
      shuffledOptions: { text: string; correct?: boolean }[];
    })
  | Extract<AredQuestion, { type: "short" | "essay" }>;

interface Graded {
  q: Prepared;
  earned: number;
  outcome: "correct" | "partial" | "wrong";
}

function prepare(concept: AredConcept): Prepared[] {
  return shuffle(concept.questions).map((q) =>
    q.type === "single"
      ? { ...q, shuffledOptions: shuffle(q.options) }
      : q,
  );
}

function grade(q: Prepared, a: Answer | undefined): Graded {
  if (q.type === "single") {
    const opt = a?.single != null ? q.shuffledOptions[a.single] : undefined;
    const earned = opt?.correct ? q.points : 0;
    return { q, earned, outcome: earned ? "correct" : "wrong" };
  }
  if (q.type === "short") {
    const ok =
      a?.short != null &&
      q.accept.map(normalize).includes(normalize(a.short));
    return { q, earned: ok ? q.points : 0, outcome: ok ? "correct" : "wrong" };
  }
  // essay
  const cov = essayCoverage(a?.essay ?? "", q.keywords);
  const earned = Math.round(cov * q.points);
  const outcome =
    cov >= 0.8 ? "correct" : cov > 0 ? "partial" : "wrong";
  return { q, earned, outcome };
}

export function AredExam() {
  const [stage, setStage] = useState<Stage>("intro");
  const [conceptId, setConceptId] = useState(aredConcepts[0].id);
  const [questions, setQuestions] = useState<Prepared[]>([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});

  const concept = getConcept(conceptId)!;

  function begin() {
    setQuestions(prepare(concept));
    setAnswers({});
    setIdx(0);
    setStage("quiz");
  }

  function setAnswer(qid: string, patch: Answer) {
    setAnswers((prev) => ({ ...prev, [qid]: { ...prev[qid], ...patch } }));
  }

  if (stage === "intro") {
    return (
      <Intro
        concept={concept}
        conceptId={conceptId}
        onSelect={setConceptId}
        onBegin={begin}
      />
    );
  }

  if (stage === "quiz") {
    const q = questions[idx];
    const isLast = idx === questions.length - 1;
    return (
      <div className="mx-auto max-w-2xl p-6">
        {/* progress */}
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-muted-foreground">
              <Shuffle className="h-4 w-4" /> {concept.title} · 무작위 변형 문항
            </span>
            <span className="font-mono text-muted-foreground">
              {idx + 1} / {questions.length}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${((idx + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        <QuestionView
          q={q}
          answer={answers[q.id]}
          onAnswer={(patch) => setAnswer(q.id, patch)}
        />

        <div className="mt-6 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            disabled={idx === 0}
          >
            <ArrowLeft className="h-4 w-4" /> 이전
          </Button>
          {isLast ? (
            <Button onClick={() => setStage("result")}>
              <ClipboardCheck className="h-4 w-4" /> 제출하고 채점
            </Button>
          ) : (
            <Button onClick={() => setIdx((i) => i + 1)}>
              다음 <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    );
  }

  // result
  const graded = questions.map((q) => grade(q, answers[q.id]));
  const earned = graded.reduce((s, g) => s + g.earned, 0);
  const total = graded.reduce((s, g) => s + g.q.points, 0);
  const achievement = Math.round((earned / total) * 100);
  const passed = achievement >= concept.passThreshold;

  return (
    <Result
      concept={concept}
      graded={graded}
      achievement={achievement}
      passed={passed}
      onRetry={begin}
      onOther={() => setStage("intro")}
    />
  );
}

// ---------- Intro ----------

function Intro({
  concept,
  conceptId,
  onSelect,
  onBegin,
}: {
  concept: AredConcept;
  conceptId: string;
  onSelect: (id: string) => void;
  onBegin: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl p-6">
      <div className="rounded-xl border border-border bg-surface p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-lg bg-primary/10 text-primary">
            <ClipboardCheck className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold">A-RED 응시 준비</h2>
            <p className="text-sm text-muted-foreground">
              준비됐다고 생각될 때 스스로 응시를 선포하세요.
            </p>
          </div>
        </div>

        <ul className="mb-5 space-y-2 rounded-lg bg-surface-muted/50 p-4 text-sm text-muted-foreground">
          <li className="flex gap-2">
            <Shuffle className="h-4 w-4 shrink-0 text-primary" /> GPT-4o가 합성한{" "}
            <b className="text-foreground">무작위 변형 문항</b>이 출제됩니다.
          </li>
          <li className="flex gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-primary" /> 정량 채점 +
            서술형 <b className="text-foreground">이해도 검증(SESA)</b>을 함께 반영.
          </li>
          <li className="flex gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" /> 성취율{" "}
            <b className="text-foreground">{concept.passThreshold}%</b> 이상이면
            합격 → DKT 지식 맵·이수과목 반영.
          </li>
        </ul>

        <label className="mb-2 block text-sm font-medium">개념 선택</label>
        <div className="mb-5 grid gap-2 sm:grid-cols-3">
          {aredConcepts.map((c) => (
            <button
              key={c.id}
              onClick={() => onSelect(c.id)}
              className={cn(
                "rounded-lg border-2 p-3 text-left transition-colors",
                c.id === conceptId
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/40",
              )}
            >
              <Badge tone="primary">{c.subject}</Badge>
              <p className="mt-1.5 text-sm font-semibold">{c.title}</p>
              <p className="text-xs text-muted-foreground">
                {c.questions.length}문항
              </p>
            </button>
          ))}
        </div>

        <Button size="lg" className="w-full" onClick={onBegin}>
          <ClipboardCheck className="h-4 w-4" /> {concept.title} 응시 시작
        </Button>
      </div>
    </div>
  );
}

// ---------- Question ----------

function QuestionView({
  q,
  answer,
  onAnswer,
}: {
  q: Prepared;
  answer: Answer | undefined;
  onAnswer: (patch: Answer) => void;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-6">
      <div className="mb-4 flex items-center gap-2">
        <Badge tone="default">
          {q.type === "single"
            ? "객관식"
            : q.type === "short"
              ? "단답형"
              : "서술형 · 구술 검증"}
        </Badge>
        <span className="text-xs text-muted-foreground">{q.points}점</span>
      </div>
      <p className="mb-5 text-base font-medium leading-relaxed">{q.prompt}</p>

      {q.type === "single" && (
        <div className="space-y-2">
          {q.shuffledOptions.map((opt, i) => (
            <button
              key={i}
              onClick={() => onAnswer({ single: i })}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg border-2 px-4 py-3 text-left text-sm transition-colors",
                answer?.single === i
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/40",
              )}
            >
              <span
                className={cn(
                  "grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs font-bold",
                  answer?.single === i
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground",
                )}
              >
                {String.fromCharCode(65 + i)}
              </span>
              {opt.text}
            </button>
          ))}
        </div>
      )}

      {q.type === "short" && (
        <input
          value={answer?.short ?? ""}
          onChange={(e) => onAnswer({ short: e.target.value })}
          placeholder="정답을 입력하세요"
          className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
        />
      )}

      {q.type === "essay" && (
        <>
          <textarea
            value={answer?.essay ?? ""}
            onChange={(e) => onAnswer({ essay: e.target.value })}
            rows={5}
            placeholder="자신의 언어로 풀이 과정을 설명하세요…"
            className="w-full resize-y rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
          />
          <p className="mt-2 text-xs text-muted-foreground">
            AI가 설명의 논리와 핵심 개념 포함 여부로 이해도를 측정합니다.
          </p>
        </>
      )}
    </div>
  );
}

// ---------- Result ----------

const outcomeMeta = {
  correct: { tone: "mastered" as const, label: "정답", icon: CheckCircle2 },
  partial: { tone: "learning" as const, label: "부분 인정", icon: Sparkles },
  wrong: { tone: "struggling" as const, label: "오답", icon: XCircle },
};

function Result({
  concept,
  graded,
  achievement,
  passed,
  onRetry,
  onOther,
}: {
  concept: AredConcept;
  graded: Graded[];
  achievement: number;
  passed: boolean;
  onRetry: () => void;
  onOther: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl p-6">
      {/* verdict */}
      <div
        className={cn(
          "mb-6 rounded-xl border-2 p-6 text-center",
          passed
            ? "border-mastered/40 bg-mastered/5"
            : "border-struggling/40 bg-struggling/5",
        )}
      >
        <div
          className={cn(
            "mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full",
            passed
              ? "bg-mastered/15 text-mastered"
              : "bg-struggling/15 text-struggling",
          )}
        >
          {passed ? (
            <CheckCircle2 className="h-8 w-8" />
          ) : (
            <XCircle className="h-8 w-8" />
          )}
        </div>
        <p className="text-sm text-muted-foreground">{concept.title} · 성취율</p>
        <p
          className={cn(
            "font-mono text-4xl font-bold tabular-nums",
            passed ? "text-mastered" : "text-struggling",
          )}
        >
          {achievement}%
        </p>
        <Badge
          tone={passed ? "mastered" : "struggling"}
          className="mt-2"
        >
          {passed
            ? `합격 (기준 ${concept.passThreshold}%)`
            : `불합격 (기준 ${concept.passThreshold}%)`}
        </Badge>
        <p className="mt-3 text-sm text-muted-foreground">
          {passed
            ? "DKT 지식 맵과 이수과목 현황에 반영되었습니다."
            : "피드백을 확인하고 준비되면 다시 응시하세요."}
        </p>
      </div>

      {/* breakdown */}
      <div className="space-y-2">
        {graded.map((g, i) => {
          const meta = outcomeMeta[g.outcome];
          const Icon = meta.icon;
          return (
            <div
              key={g.q.id}
              className="rounded-lg border border-border bg-surface p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium">
                  {i + 1}. {g.q.prompt}
                </p>
                <span className="shrink-0 font-mono text-xs text-muted-foreground">
                  {g.earned}/{g.q.points}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Badge tone={meta.tone}>
                  <Icon className="h-3 w-3" /> {meta.label}
                </Badge>
                {g.outcome !== "correct" && g.q.type === "essay" && (
                  <span className="text-xs text-muted-foreground">
                    핵심 포인트: {g.q.hint}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* actions */}
      <div className="mt-6 flex flex-wrap gap-2">
        <Button onClick={onRetry} variant={passed ? "outline" : "primary"}>
          <RotateCcw className="h-4 w-4" /> 다시 응시
        </Button>
        <Button onClick={onOther} variant="secondary">
          다른 개념 응시
        </Button>
        <Link href="/student/knowledge-map" className="ml-auto">
          <Button variant="ghost">
            <Network className="h-4 w-4" /> 지식 노드 맵 보기
          </Button>
        </Link>
      </div>
    </div>
  );
}
