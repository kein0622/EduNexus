"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Lock, CheckCircle2, Loader2, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MasteryStatus } from "@/lib/types";
import type { KNodeData } from "./layout";

const statusMeta: Record<
  MasteryStatus,
  { ring: string; bar: string; icon: typeof Lock; label: string }
> = {
  mastered: {
    ring: "border-mastered/60",
    bar: "bg-mastered",
    icon: CheckCircle2,
    label: "숙련",
  },
  learning: {
    ring: "border-learning/60",
    bar: "bg-learning",
    icon: Loader2,
    label: "학습중",
  },
  struggling: {
    ring: "border-struggling/60",
    bar: "bg-struggling",
    icon: AlertTriangle,
    label: "결손 위험",
  },
  locked: {
    ring: "border-locked/40",
    bar: "bg-locked",
    icon: Lock,
    label: "잠김",
  },
};

export function KnowledgeNodeCard({ data, selected }: NodeProps) {
  const { node } = data as KNodeData;
  const meta = statusMeta[node.status];
  const Icon = meta.icon;
  const pct = Math.round(node.mastery * 100);
  const locked = node.status === "locked";

  return (
    <div
      className={cn(
        "w-52 rounded-xl border-2 bg-surface p-3 shadow-sm transition-shadow",
        meta.ring,
        selected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
        locked && "opacity-60",
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2 !w-2 !border-none !bg-border"
      />
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-bold leading-snug">{node.title}</p>
        <Icon
          className={cn(
            "h-4 w-4 shrink-0",
            node.status === "mastered" && "text-mastered",
            node.status === "learning" && "text-learning",
            node.status === "struggling" && "text-struggling",
            node.status === "locked" && "text-locked",
          )}
        />
      </div>
      {node.required && (
        <span className="mt-1 inline-block rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
          필수 이수
        </span>
      )}
      <div className="mt-3">
        <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>{meta.label}</span>
          <span className="font-mono font-semibold text-foreground">
            {locked ? "—" : `${pct}%`}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
          <div
            className={cn("h-full rounded-full transition-all", meta.bar)}
            style={{ width: locked ? "0%" : `${pct}%` }}
          />
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !border-none !bg-border"
      />
    </div>
  );
}
