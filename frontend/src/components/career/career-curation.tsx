"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Compass,
  Brain,
  Sigma,
  PenLine,
  ChefHat,
  Landmark,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Lock,
  Sparkles,
  CalendarPlus,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  valueAreas,
  diagnosisItems,
  AGREEMENT,
  areaScores,
  recommendFields,
  getField,
  careerFields,
  type CareerField,
  type SubjectStatus,
} from "@/lib/career";

type Stage = "intro" | "pick" | "diagnosis" | "recommend" | "curation" | "done";

const fieldIcon: Record<string, LucideIcon> = {
  ai: Brain,
  math: Sigma,
  writer: PenLine,
  chef: ChefHat,
  leader: Landmark,
};

const statusMeta: Record<
  SubjectStatus,
  { tone: "mastered" | "learning" | "locked"; label: string; icon: LucideIcon }
> = {
  done: { tone: "mastered", label: "이수 완료", icon: CheckCircle2 },
  progress: { tone: "learning", label: "이수 중", icon: Loader2 },
  todo: { tone: "locked", label: "미이수", icon: Lock },
};

export function CareerCuration() {
  const [stage, setStage] = useState<Stage>("intro");
  const [fieldId, setFieldId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [enrolled, setEnrolled] = useState<string[]>([]);

  const field = fieldId ? getField(fieldId) : null;

  function chooseField(id: string) {
    setFieldId(id);
    // preselect all not-yet-taken subjects for enrollment
    const f = getField(id);
    setEnrolled(f ? f.subjects.filter((s) => s.status === "todo").map((s) => s.name) : []);
    setStage("curation");
  }

  // ---------- intro ----------
  if (stage === "intro") {
    return (
      <Shell>
        <div className="rounded-xl border border-border bg-surface p-6 text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary">
            <Compass className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold">희망 진로가 정해져 있나요?</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            결정형은 바로 과목 큐레이션으로, 미결정형은 5영역 가치 진단으로
            안내합니다.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => setStage("pick")}
              className="rounded-xl border-2 border-border p-5 text-left transition-colors hover:border-primary hover:bg-primary/5"
            >
              <CheckCircle2 className="mb-2 h-6 w-6 text-primary" />
              <p className="font-bold">네, 정했어요 (결정형)</p>
              <p className="mt-1 text-xs text-muted-foreground">
                희망 분야의 필수 선수과목을 바로 큐레이션
              </p>
            </button>
            <button
              onClick={() => setStage("diagnosis")}
              className="rounded-xl border-2 border-border p-5 text-left transition-colors hover:border-primary hover:bg-primary/5"
            >
              <Sparkles className="mb-2 h-6 w-6 text-primary" />
              <p className="font-bold">아직 고민중이에요 (미결정형)</p>
              <p className="mt-1 text-xs text-muted-foreground">
                5영역 40종 가치 진단으로 적성 분야 발견
              </p>
            </button>
          </div>
        </div>
      </Shell>
    );
  }

  // ---------- pick (결정형) ----------
  if (stage === "pick") {
    return (
      <Shell>
        <BackBar onBack={() => setStage("intro")} />
        <h2 className="mb-3 text-lg font-bold">희망 진로 분야를 선택하세요</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {careerFields.map((f) => (
            <FieldCard key={f.id} field={f} onClick={() => chooseField(f.id)} />
          ))}
        </div>
      </Shell>
    );
  }

  // ---------- diagnosis (미결정형) ----------
  if (stage === "diagnosis") {
    const answeredCount = Object.keys(answers).length;
    const allAnswered = answeredCount === diagnosisItems.length;
    return (
      <Shell>
        <BackBar onBack={() => setStage("intro")} />
        <div className="mb-4">
          <h2 className="text-lg font-bold">5영역 가치 진단</h2>
          <p className="text-sm text-muted-foreground">
            각 문항에 얼마나 동의하는지 선택하세요. ({answeredCount}/
            {diagnosisItems.length})
          </p>
        </div>
        <div className="space-y-2">
          {diagnosisItems.map((item, i) => (
            <div
              key={item.id}
              className="rounded-lg border border-border bg-surface p-4"
            >
              <p className="mb-3 text-sm font-medium">
                {i + 1}. {item.statement}
              </p>
              <div className="flex gap-2">
                {AGREEMENT.map((a) => (
                  <button
                    key={a.value}
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [item.id]: a.value }))
                    }
                    className={cn(
                      "flex-1 rounded-md border py-2 text-xs font-medium transition-colors",
                      answers[item.id] === a.value
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-muted-foreground hover:border-primary/40",
                    )}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex justify-end">
          <Button disabled={!allAnswered} onClick={() => setStage("recommend")}>
            진단 결과 보기 <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </Shell>
    );
  }

  // ---------- recommend (미결정형 결과) ----------
  if (stage === "recommend") {
    const scores = areaScores(answers);
    const ranked = recommendFields(scores);
    const top = [...valueAreas].sort((a, b) => scores[b.id] - scores[a.id]);
    return (
      <Shell>
        <BackBar onBack={() => setStage("diagnosis")} />
        <h2 className="mb-1 text-lg font-bold">가치 진단 결과</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          가장 높은 영역은{" "}
          <b className="text-primary">{top[0].title}</b>입니다. 아래 추천 분야
          중 하나를 선택해 과목을 큐레이션하세요.
        </p>

        <div className="mb-6 rounded-xl border border-border bg-surface p-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            영역별 성향
          </p>
          <div className="space-y-2.5">
            {top.map((area) => (
              <div key={area.id}>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{area.title}</span>
                  <span className="font-mono text-muted-foreground">
                    {Math.round(scores[area.id] * 100)}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${scores[area.id] * 100}%`,
                      background: area.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="mb-3 text-sm font-semibold">추천 진로 분야</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {ranked.slice(0, 4).map(({ field: f, match }, i) => (
            <FieldCard
              key={f.id}
              field={f}
              match={match}
              recommended={i === 0}
              onClick={() => chooseField(f.id)}
            />
          ))}
        </div>
      </Shell>
    );
  }

  // ---------- curation ----------
  if (stage === "curation" && field) {
    const Icon = fieldIcon[field.id] ?? Compass;
    function toggle(name: string) {
      setEnrolled((prev) =>
        prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name],
      );
    }
    return (
      <Shell>
        <BackBar onBack={() => setStage("intro")} />
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-border bg-surface p-5">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold">{field.title}</h2>
            <p className="text-sm text-muted-foreground">{field.tagline}</p>
          </div>
        </div>

        <p className="mb-3 text-sm font-semibold">
          고교학점제 연계 필수 선수과목
        </p>
        <div className="space-y-2">
          {field.subjects.map((s) => {
            const meta = statusMeta[s.status];
            const StatusIcon = meta.icon;
            const selectable = s.status === "todo";
            const checked = enrolled.includes(s.name);
            return (
              <label
                key={s.name}
                className={cn(
                  "flex items-center gap-3 rounded-lg border p-3",
                  selectable
                    ? "cursor-pointer border-border hover:border-primary/40"
                    : "border-border opacity-90",
                )}
              >
                {selectable ? (
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(s.name)}
                    className="h-4 w-4 accent-[var(--color-primary)]"
                  />
                ) : (
                  <StatusIcon
                    className={cn(
                      "h-4 w-4",
                      s.status === "done" ? "text-mastered" : "text-learning",
                    )}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.note}</p>
                </div>
                <Badge tone={meta.tone}>{meta.label}</Badge>
              </label>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            수강 신청 <b className="text-foreground">{enrolled.length}</b>과목
            선택됨
          </p>
          <Button
            disabled={enrolled.length === 0}
            onClick={() => setStage("done")}
          >
            <CalendarPlus className="h-4 w-4" /> 희망 과목 수강 신청
          </Button>
        </div>
      </Shell>
    );
  }

  // ---------- done ----------
  if (stage === "done" && field) {
    return (
      <Shell>
        <div className="rounded-xl border-2 border-mastered/40 bg-mastered/5 p-6 text-center">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-mastered/15 text-mastered">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="text-lg font-bold">수강 신청 완료</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            <b className="text-foreground">{field.title}</b> 진로에 맞춰 아래
            과목이 신청되었습니다.
          </p>
          <div className="mx-auto mt-4 flex max-w-md flex-wrap justify-center gap-2">
            {enrolled.map((name) => (
              <Badge key={name} tone="primary">
                {name}
              </Badge>
            ))}
          </div>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button variant="secondary" onClick={() => setStage("intro")}>
            처음으로
          </Button>
          <Link href="/student/knowledge-map">
            <Button variant="ghost">지식 노드 맵 보기</Button>
          </Link>
        </div>
      </Shell>
    );
  }

  return null;
}

// ---------- shared ----------

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-2xl p-6">{children}</div>;
}

function BackBar({ onBack }: { onBack: () => void }) {
  return (
    <button
      onClick={onBack}
      className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="h-4 w-4" /> 이전
    </button>
  );
}

function FieldCard({
  field,
  match,
  recommended,
  onClick,
}: {
  field: CareerField;
  match?: number;
  recommended?: boolean;
  onClick: () => void;
}) {
  const Icon = fieldIcon[field.id] ?? Compass;
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-start gap-3 rounded-xl border-2 p-4 text-left transition-colors",
        recommended
          ? "border-primary bg-primary/5"
          : "border-border hover:border-primary/40",
      )}
    >
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="font-bold">{field.title}</p>
          {recommended && <Badge tone="primary">추천</Badge>}
        </div>
        <p className="text-xs text-muted-foreground">{field.tagline}</p>
        {match != null && (
          <p className="mt-1 font-mono text-xs text-primary">
            적합도 {Math.round(match * 100)}%
          </p>
        )}
      </div>
    </button>
  );
}
