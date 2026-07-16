"use client";

import { useEffect, useState } from "react";
import { MessagesSquare, Plus, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import type { CounselingRecord } from "@/lib/types";

const KINDS: CounselingRecord["kind"][] = ["학습", "진로", "정서", "생활"];

const counselingTone: Record<
  CounselingRecord["kind"],
  "primary" | "mastered" | "learning" | "default"
> = {
  학습: "primary",
  진로: "mastered",
  정서: "learning",
  생활: "default",
};

const storageKey = (studentId: string) => `edunexus.counseling.${studentId}`;

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function CounselingSection({
  studentId,
  initial,
}: {
  studentId: string;
  initial: CounselingRecord[];
}) {
  const { user } = useAuth();
  // records added by the teacher in this browser (persisted locally until a
  // backend POST /students/{id}/counseling exists)
  const [added, setAdded] = useState<CounselingRecord[]>([]);
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<CounselingRecord["kind"]>("학습");
  const [date, setDate] = useState(today);
  const [note, setNote] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey(studentId));
      if (raw) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration of locally-saved records
        setAdded(JSON.parse(raw) as CounselingRecord[]);
      }
    } catch {
      /* ignore malformed storage */
    }
  }, [studentId]);

  function persist(next: CounselingRecord[]) {
    setAdded(next);
    window.localStorage.setItem(storageKey(studentId), JSON.stringify(next));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) return;
    const record: CounselingRecord = {
      id: `local-${Date.now()}`,
      date: date || today(),
      kind,
      teacher: user?.name ?? "교사",
      note: trimmed,
    };
    persist([record, ...added]);
    setNote("");
    setKind("학습");
    setDate(today());
    setOpen(false);
  }

  function remove(id: string) {
    persist(added.filter((r) => r.id !== id));
  }

  // newest first: locally-added on top, then seed records
  const records = [...added, ...initial];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <MessagesSquare className="h-4 w-4 text-primary" /> 면담 기록
        </CardTitle>
        <Button
          size="sm"
          variant={open ? "secondary" : "primary"}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? (
            <>
              <X className="h-4 w-4" /> 취소
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" /> 면담 추가
            </>
          )}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {open && (
          <form
            onSubmit={submit}
            className="space-y-3 rounded-lg border border-border bg-surface-muted/40 p-3"
          >
            <div className="flex flex-wrap gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  유형
                </label>
                <div className="flex gap-1">
                  {KINDS.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setKind(k)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        kind === k
                          ? "bg-primary text-primary-foreground"
                          : "bg-surface text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label
                  htmlFor="c-date"
                  className="mb-1 block text-xs font-medium text-muted-foreground"
                >
                  날짜
                </label>
                <input
                  id="c-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="rounded-md border border-border bg-background px-2.5 py-1 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="c-note"
                className="mb-1 block text-xs font-medium text-muted-foreground"
              >
                면담 내용
              </label>
              <textarea
                id="c-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="면담 내용을 입력하세요…"
                className="w-full resize-y rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="sm" disabled={!note.trim()}>
                저장
              </Button>
            </div>
          </form>
        )}

        {records.length === 0 && (
          <p className="py-4 text-center text-sm text-muted-foreground">
            면담 기록이 없습니다. 첫 면담을 추가해 보세요.
          </p>
        )}

        {records.map((c) => {
          const isLocal = c.id.startsWith("local-");
          return (
            <div
              key={c.id}
              className="group border-l-2 border-border pl-3"
            >
              <div className="mb-1 flex items-center gap-2">
                <Badge tone={counselingTone[c.kind]}>{c.kind}</Badge>
                <span className="text-xs text-muted-foreground">
                  {c.date} · {c.teacher}
                </span>
                {isLocal && (
                  <button
                    onClick={() => remove(c.id)}
                    className="ml-auto rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-surface-muted hover:text-struggling group-hover:opacity-100"
                    aria-label="삭제"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <p className="text-sm leading-relaxed text-foreground">{c.note}</p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
