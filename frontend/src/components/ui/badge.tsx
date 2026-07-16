import * as React from "react";
import { cn } from "@/lib/utils";

type Tone =
  | "default"
  | "primary"
  | "mastered"
  | "learning"
  | "struggling"
  | "locked";

const tones: Record<Tone, string> = {
  default: "bg-surface-muted text-muted-foreground",
  primary: "bg-primary/10 text-primary",
  mastered: "bg-mastered/15 text-mastered",
  learning: "bg-learning/15 text-learning",
  struggling: "bg-struggling/15 text-struggling",
  locked: "bg-locked/15 text-locked",
};

export function Badge({
  className,
  tone = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
