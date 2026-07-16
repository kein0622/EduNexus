"use client";

import { X, ArrowRight, BookOpen, Mic, ClipboardCheck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { KnowledgeNode } from "@/lib/types";

const statusTone = {
  mastered: { tone: "mastered" as const, label: "숙련 완료" },
  learning: { tone: "learning" as const, label: "학습 진행중" },
  struggling: { tone: "struggling" as const, label: "결손 위험" },
  locked: { tone: "locked" as const, label: "선수 개념 필요" },
};

export function NodeDetail({
  node,
  prereqTitles,
  onClose,
}: {
  node: KnowledgeNode;
  prereqTitles: string[];
  onClose: () => void;
}) {
  const meta = statusTone[node.status];
  const pct = Math.round(node.mastery * 100);
  return (
    <div className="flex h-full w-80 shrink-0 flex-col border-l border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          개념 상세
        </span>
        <button
          onClick={onClose}
          className="rounded p-1 text-muted-foreground hover:bg-surface-muted"
          aria-label="닫기"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge tone="primary">{node.subject}</Badge>
            <Badge tone={meta.tone}>{meta.label}</Badge>
            {node.required && <Badge tone="primary">필수 이수</Badge>}
          </div>
          <h2 className="text-lg font-bold">{node.title}</h2>
          {node.summary && (
            <p className="mt-1 text-sm text-muted-foreground">{node.summary}</p>
          )}
        </div>

        {node.status !== "locked" && (
          <div>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">DKT 숙련도</span>
              <span className="font-mono font-bold">{pct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            선수 개념
          </p>
          {prereqTitles.length ? (
            <ul className="space-y-1">
              {prereqTitles.map((t) => (
                <li
                  key={t}
                  className="flex items-center gap-2 text-sm text-foreground"
                >
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  {t}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">없음 (시작 개념)</p>
          )}
        </div>
      </div>

      <div className="space-y-2 border-t border-border p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          학습 경로 선택
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" size="sm" disabled={node.status === "locked"}>
            <BookOpen className="h-4 w-4" /> 디지털 교재
          </Button>
          <Button variant="secondary" size="sm" disabled={node.status === "locked"}>
            <Mic className="h-4 w-4" /> AI 튜터
          </Button>
        </div>
        <Link href="/test" className="block">
          <Button
            size="sm"
            className="w-full"
            disabled={node.status === "locked"}
          >
            <ClipboardCheck className="h-4 w-4" /> A-RED 응시하기
          </Button>
        </Link>
      </div>
    </div>
  );
}
