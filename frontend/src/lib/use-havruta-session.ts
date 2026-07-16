"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gini as computeGini, quietestIndex } from "./gini";
import type { HavrutaRoom, Participant } from "./types";

export interface LiveParticipant extends Participant {
  speaking: boolean;
}

export interface Intervention {
  active: boolean;
  participantId?: string;
  participantName?: string;
  at: number;
}

/** 발화 불평등 위험 역치 (PRD FR-02 / GINI_401). 초과 시 퍼실리테이터 개입. */
const THRESHOLD = 0.4;
const TICK_MS = 500;
/**
 * How often the AI evaluates participation balance.
 * 규격은 30초 주기(PRD 4.2.2)이나, 시연에서 개입 장면을 보여주려고 12초로 당겨둠.
 * 실연동 시 서버가 30초 주기로 gini 패킷을 push하므로 이 값은 시뮬레이션에만 영향.
 */
const EVAL_INTERVAL_S = 12;
/** Per-tick base speaking probability for simulated remote peers. */
const SIM_BASE_PROB: Record<string, number> = {
  "p-2": 0.8, // 한지우 — dominant speaker
  "p-3": 0.12, // 오세훈 — passive
  "p-4": 0.5, // 배유나 — moderate
};

export function useHavrutaSession(room: HavrutaRoom, simulate: boolean) {
  const [participants, setParticipants] = useState<LiveParticipant[]>(() =>
    room.participants.map((p) => ({ ...p, speaking: false })),
  );
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [giniValue, setGiniValue] = useState(0);
  const [giniHistory, setGiniHistory] = useState<number[]>([]);
  const [intervention, setIntervention] = useState<Intervention>({
    active: false,
    at: 0,
  });

  // refs for the audio analyser + timers (avoid re-creating on each render)
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const boostRef = useRef<{ id: string; until: number } | null>(null);
  const lastEvalRef = useRef(0);

  // ---- acquire local media + set up self voice-activity detection ----
  useEffect(() => {
    let cancelled = false;
    let stream: MediaStream | undefined;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        setLocalStream(stream);
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        const ctx = new AudioCtx();
        const srcNode = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        srcNode.connect(analyser);
        audioCtxRef.current = ctx;
        analyserRef.current = analyser;
      } catch {
        if (!cancelled)
          setMediaError(
            "카메라/마이크 권한이 필요합니다. 브라우저 권한을 허용해 주세요.",
          );
      }
    })();
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  const selfSpeaking = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser || !micOn) return false;
    const buf = new Uint8Array(analyser.fftSize);
    analyser.getByteTimeDomainData(buf);
    let sumSq = 0;
    for (let i = 0; i < buf.length; i++) {
      const v = (buf[i] - 128) / 128;
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / buf.length);
    return rms > 0.04; // empirical voice-activity threshold
  }, [micOn]);

  // ---- main simulation / metric loop ----
  useEffect(() => {
    if (room.status === "ended") return;
    const timer = setInterval(() => {
      setParticipants((prev) => {
        const boost = boostRef.current;
        const next = prev.map((p) => {
          let speaking = false;
          if (p.isSelf) {
            speaking = selfSpeaking();
          } else if (simulate) {
            let prob = SIM_BASE_PROB[p.id] ?? 0.3;
            if (boost && boost.id === p.id && Date.now() < boost.until) {
              prob = 0.9; // AI handed them the floor
            }
            speaking = Math.random() < prob;
          }
          return {
            ...p,
            speaking,
            speakingSeconds: speaking
              ? p.speakingSeconds + TICK_MS / 1000
              : p.speakingSeconds,
          };
        });

        // live Gini gauge
        const g = computeGini(next.map((p) => p.speakingSeconds));
        setGiniValue(g);
        setGiniHistory((h) => [...h.slice(-59), g]);

        // periodic AI evaluation (spec: 30초 주기)
        const now = Date.now();
        if (now - lastEvalRef.current >= EVAL_INTERVAL_S * 1000) {
          lastEvalRef.current = now;
          if (g > THRESHOLD) {
            const idx = quietestIndex(next.map((p) => p.speakingSeconds));
            const target = next[idx];
            if (target && !target.isSelf) {
              boostRef.current = { id: target.id, until: now + 10000 };
            }
            setIntervention({
              active: true,
              participantId: target?.id,
              participantName: target?.name,
              at: now,
            });
          } else {
            setIntervention((iv) =>
              iv.active ? { ...iv, active: false } : iv,
            );
            boostRef.current = null;
          }
        }
        return next;
      });
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [room.status, simulate, selfSpeaking]);

  const toggleMic = useCallback(() => {
    setMicOn((on) => {
      localStream?.getAudioTracks().forEach((t) => (t.enabled = !on));
      return !on;
    });
  }, [localStream]);

  const toggleCam = useCallback(() => {
    setCamOn((on) => {
      localStream?.getVideoTracks().forEach((t) => (t.enabled = !on));
      return !on;
    });
  }, [localStream]);

  const dismissIntervention = useCallback(
    () => setIntervention((iv) => ({ ...iv, active: false })),
    [],
  );

  return {
    participants,
    localStream,
    mediaError,
    micOn,
    camOn,
    giniValue,
    giniHistory,
    threshold: THRESHOLD,
    intervalSeconds: EVAL_INTERVAL_S,
    intervention,
    toggleMic,
    toggleCam,
    dismissIntervention,
  };
}
