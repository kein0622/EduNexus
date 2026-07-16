"use client";

import { useEffect, useRef } from "react";
import { MicOff, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LiveParticipant } from "@/lib/use-havruta-session";

function fmt(s: number) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export function VideoTile({
  participant,
  stream,
  camOn = true,
  micOn = true,
  nudged = false,
  avatarColor,
}: {
  participant: LiveParticipant;
  stream?: MediaStream | null;
  camOn?: boolean;
  micOn?: boolean;
  nudged?: boolean;
  avatarColor?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const initial = participant.name.replace(/^나 \(|\)$/g, "").trim().charAt(0);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const showVideo = participant.isSelf && stream && camOn;

  return (
    <div
      className={cn(
        "relative aspect-video overflow-hidden rounded-xl border-2 bg-surface-muted transition-all",
        participant.speaking
          ? "border-mastered shadow-[0_0_0_3px] shadow-mastered/25"
          : "border-border",
        nudged && "border-primary shadow-[0_0_0_3px] shadow-primary/30",
      )}
    >
      {showVideo ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={participant.isSelf}
          className="h-full w-full -scale-x-100 object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <div
            className="grid h-16 w-16 place-items-center rounded-full text-2xl font-bold text-white"
            style={{ background: avatarColor ?? "#6366f1" }}
          >
            {initial}
          </div>
        </div>
      )}

      {nudged && (
        <div className="absolute inset-x-0 top-0 flex items-center justify-center gap-1 bg-primary/90 py-1 text-xs font-semibold text-primary-foreground">
          <Sparkles className="h-3 w-3" /> AI가 발언권을 넘겼어요
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/70 to-transparent px-3 py-2">
        <span className="flex items-center gap-1.5 text-sm font-medium text-white">
          {!micOn && <MicOff className="h-3.5 w-3.5 text-struggling" />}
          {participant.name}
        </span>
        <span className="font-mono text-xs tabular-nums text-white/90">
          {fmt(participant.speakingSeconds)}
        </span>
      </div>
    </div>
  );
}
