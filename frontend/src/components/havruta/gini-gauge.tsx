"use client";

import { cn } from "@/lib/utils";

/**
 * Live Gini gauge: a horizontal meter with a threshold marker and a small
 * sparkline of recent samples. Green when balanced, red past the threshold.
 */
export function GiniGauge({
  value,
  threshold,
  history,
  intervalSeconds,
}: {
  value: number;
  threshold: number;
  history: number[];
  intervalSeconds: number;
}) {
  const over = value > threshold;
  const pct = Math.min(100, value * 100);
  const thresholdPct = threshold * 100;

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="mb-2 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            발화 지니계수
          </p>
          <p className="text-[11px] text-muted-foreground">
            {intervalSeconds}초 주기 분석
          </p>
        </div>
        <span
          className={cn(
            "font-mono text-2xl font-bold tabular-nums",
            over ? "text-struggling" : "text-mastered",
          )}
        >
          {value.toFixed(3)}
        </span>
      </div>

      <div className="relative h-3 overflow-hidden rounded-full bg-surface-muted">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            over ? "bg-struggling" : "bg-mastered",
          )}
          style={{ width: `${pct}%` }}
        />
        <div
          className="absolute top-0 h-full w-0.5 bg-foreground/70"
          style={{ left: `${thresholdPct}%` }}
          title={`역치 ${threshold}`}
        />
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
        <span>0.0 · 평등</span>
        <span style={{ marginLeft: `${thresholdPct - 8}%` }}>
          역치 {threshold}
        </span>
        <span>1.0 · 독점</span>
      </div>

      <Sparkline history={history} threshold={threshold} />
    </div>
  );
}

function Sparkline({
  history,
  threshold,
}: {
  history: number[];
  threshold: number;
}) {
  if (history.length < 2) return null;
  const w = 100;
  const h = 24;
  const pts = history
    .map((v, i) => {
      const x = (i / (history.length - 1)) * w;
      const y = h - Math.min(1, v) * h;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const thY = h - threshold * h;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className="mt-3 h-6 w-full"
    >
      <line
        x1="0"
        x2={w}
        y1={thY}
        y2={thY}
        stroke="var(--color-border)"
        strokeDasharray="3 3"
        strokeWidth="0.5"
      />
      <polyline
        points={pts}
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
