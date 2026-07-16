"use client";

import Link from "next/link";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Users,
  Sparkles,
  X,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { config } from "@/lib/config";
import { useHavrutaSession } from "@/lib/use-havruta-session";
import type { HavrutaRoom } from "@/lib/types";
import { GiniGauge } from "./gini-gauge";
import { VideoTile } from "./video-tile";

const avatarColors = ["#6366f1", "#0ea5e9", "#10b981", "#f59e0b", "#f43f5e"];

export function RoomClient({ room }: { room: HavrutaRoom }) {
  const s = useHavrutaSession(room, config.simulate);
  const totalSpeaking =
    s.participants.reduce((a, p) => a + p.speakingSeconds, 0) || 1;

  return (
    <div className="flex h-screen flex-col">
      {/* top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Badge tone="primary">{room.subject}</Badge>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Users className="h-3.5 w-3.5" />
              {s.participants.length}/{room.capacity}명
            </span>
          </div>
          <h1 className="mt-1 truncate text-base font-bold">{room.topic}</h1>
        </div>
        <Link href="/havruta">
          <Button variant="danger" size="sm">
            <PhoneOff className="h-4 w-4" /> 나가기
          </Button>
        </Link>
      </div>

      {s.mediaError && (
        <div className="flex items-center gap-2 border-b border-border bg-learning/10 px-6 py-2 text-sm text-learning">
          <AlertTriangle className="h-4 w-4" /> {s.mediaError} (시뮬레이션으로
          계속 진행합니다)
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        {/* video grid + controls */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto p-6">
            {s.intervention.active && (
              <div className="mb-4 flex items-center gap-3 rounded-xl border border-primary/40 bg-primary/10 px-4 py-3">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div className="flex-1 text-sm">
                  <p className="font-semibold text-primary">
                    AI 퍼실리테이터 개입
                  </p>
                  <p className="text-muted-foreground">
                    발화 지니계수가 역치({s.threshold})를 초과했습니다.{" "}
                    <span className="font-medium text-foreground">
                      {s.intervention.participantName}
                    </span>
                    님에게 발언권을 넘깁니다.
                  </p>
                </div>
                <button
                  onClick={s.dismissIntervention}
                  className="rounded p-1 text-muted-foreground hover:bg-surface-muted"
                  aria-label="닫기"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <div
              className={cn(
                "grid gap-4",
                s.participants.length <= 2
                  ? "grid-cols-1 sm:grid-cols-2"
                  : "grid-cols-2",
              )}
            >
              {s.participants.map((p, i) => (
                <VideoTile
                  key={p.id}
                  participant={p}
                  stream={p.isSelf ? s.localStream : null}
                  camOn={p.isSelf ? s.camOn : true}
                  micOn={p.isSelf ? s.micOn : !p.muted}
                  nudged={
                    s.intervention.active &&
                    s.intervention.participantId === p.id
                  }
                  avatarColor={avatarColors[i % avatarColors.length]}
                />
              ))}
            </div>
          </div>

          {/* control bar */}
          <div className="flex items-center justify-center gap-3 border-t border-border py-3">
            <Button
              variant={s.micOn ? "secondary" : "danger"}
              size="icon"
              onClick={s.toggleMic}
              aria-label="마이크"
            >
              {s.micOn ? (
                <Mic className="h-5 w-5" />
              ) : (
                <MicOff className="h-5 w-5" />
              )}
            </Button>
            <Button
              variant={s.camOn ? "secondary" : "danger"}
              size="icon"
              onClick={s.toggleCam}
              aria-label="카메라"
            >
              {s.camOn ? (
                <Video className="h-5 w-5" />
              ) : (
                <VideoOff className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {/* right rail: gini + participation */}
        <aside className="hidden w-80 shrink-0 flex-col gap-4 overflow-y-auto border-l border-border bg-surface/50 p-4 lg:flex">
          <GiniGauge
            value={s.giniValue}
            threshold={s.threshold}
            history={s.giniHistory}
            intervalSeconds={s.intervalSeconds}
          />

          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              발화 점유율
            </p>
            <ul className="space-y-3">
              {[...s.participants]
                .sort((a, b) => b.speakingSeconds - a.speakingSeconds)
                .map((p, i) => {
                  const share = (p.speakingSeconds / totalSpeaking) * 100;
                  return (
                    <li key={p.id}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1.5">
                          {p.speaking && (
                            <span className="h-2 w-2 animate-pulse rounded-full bg-mastered" />
                          )}
                          {p.name}
                        </span>
                        <span className="font-mono text-xs tabular-nums text-muted-foreground">
                          {share.toFixed(0)}%
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all duration-500",
                            i === 0 && share > 40
                              ? "bg-struggling"
                              : "bg-primary",
                          )}
                          style={{ width: `${share}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
