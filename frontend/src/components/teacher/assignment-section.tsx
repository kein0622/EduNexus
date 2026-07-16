"use client";

import { useEffect, useState } from "react";
import { FileText, Pencil, MessageSquareText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Assignment, AssignmentStatus } from "@/lib/types";

const assignmentMeta: Record<
  AssignmentStatus,
  { tone: "primary" | "learning" | "struggling"; label: string }
> = {
  graded: { tone: "primary", label: "채점 완료" },
  submitted: { tone: "learning", label: "제출" },
  late: { tone: "learning", label: "지각 제출" },
  missing: { tone: "struggling", label: "미제출" },
};

interface Override {
  status: AssignmentStatus;
  score?: number;
  max?: number;
  feedback?: string;
}

const storageKey = (studentId: string) => `edunexus.grading.${studentId}`;

export function AssignmentSection({
  studentId,
  initial,
}: {
  studentId: string;
  initial: Assignment[];
}) {
  const [overrides, setOverrides] = useState<Record<string, Override>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [scoreInput, setScoreInput] = useState("");
  const [feedbackInput, setFeedbackInput] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey(studentId));
      if (raw) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration of saved grades
        setOverrides(JSON.parse(raw) as Record<string, Override>);
      }
    } catch {
      /* ignore malformed storage */
    }
  }, [studentId]);

  function persist(next: Record<string, Override>) {
    setOverrides(next);
    window.localStorage.setItem(storageKey(studentId), JSON.stringify(next));
  }

  const merged: Assignment[] = initial.map((a) => ({
    ...a,
    ...overrides[a.id],
  }));

  function startEdit(a: Assignment) {
    setEditingId(a.id);
    setScoreInput(a.score != null ? String(a.score) : "");
    setFeedbackInput(a.feedback ?? "");
  }

  function save(a: Assignment) {
    const max = a.max ?? 100;
    const parsed = Number(scoreInput);
    if (scoreInput === "" || Number.isNaN(parsed) || parsed < 0 || parsed > max)
      return;
    persist({
      ...overrides,
      [a.id]: {
        status: "graded",
        score: parsed,
        max,
        feedback: feedbackInput.trim() || undefined,
      },
    });
    setEditingId(null);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" /> 과제 제출 현황
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {merged.map((a) => {
          const meta = assignmentMeta[a.status];
          const max = a.max ?? 100;
          const isEditing = editingId === a.id;
          return (
            <div key={a.id} className="rounded-lg border border-border p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{a.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {a.subject} · 마감 {a.due}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {a.status === "graded" && a.score != null && (
                    <span className="font-mono text-sm font-bold tabular-nums">
                      {a.score}/{max}
                    </span>
                  )}
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                  {a.status !== "missing" && !isEditing && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => startEdit(a)}
                    >
                      {a.status === "graded" ? (
                        <>
                          <Pencil className="h-3.5 w-3.5" /> 수정
                        </>
                      ) : (
                        "채점"
                      )}
                    </Button>
                  )}
                </div>
              </div>

              {/* saved feedback */}
              {!isEditing && a.feedback && (
                <div className="mt-2 flex items-start gap-1.5 rounded-md bg-surface-muted/60 px-2.5 py-2 text-xs text-muted-foreground">
                  <MessageSquareText className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span className="leading-relaxed text-foreground">
                    {a.feedback}
                  </span>
                </div>
              )}

              {/* grading form */}
              {isEditing && (
                <div className="mt-3 space-y-2 rounded-md border border-border bg-surface-muted/40 p-3">
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor={`score-${a.id}`}
                      className="text-xs font-medium text-muted-foreground"
                    >
                      점수
                    </label>
                    <input
                      id={`score-${a.id}`}
                      type="number"
                      min={0}
                      max={max}
                      value={scoreInput}
                      onChange={(e) => setScoreInput(e.target.value)}
                      className="w-20 rounded-md border border-border bg-background px-2 py-1 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
                    />
                    <span className="text-sm text-muted-foreground">/ {max}</span>
                  </div>
                  <textarea
                    value={feedbackInput}
                    onChange={(e) => setFeedbackInput(e.target.value)}
                    rows={2}
                    placeholder="피드백을 입력하세요 (선택)…"
                    className="w-full resize-y rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditingId(null)}
                    >
                      취소
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => save(a)}
                      disabled={scoreInput === ""}
                    >
                      저장
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
