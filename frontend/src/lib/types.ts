// Shared domain types for the EduNexus frontend.

export type Subject = "국어" | "영어" | "수학" | "과학" | "사회";

export type MasteryStatus = "mastered" | "learning" | "struggling" | "locked";

/** A single concept in the DKT knowledge graph. */
export interface KnowledgeNode {
  id: string;
  subject: Subject;
  title: string;
  /** DKT-estimated mastery probability, 0..1. */
  mastery: number;
  status: MasteryStatus;
  /** ids of prerequisite nodes that gate this one. */
  prerequisites: string[];
  /** whether this concept is a required course for admission (필수 이수). */
  required?: boolean;
  /** free-form short description shown in the detail panel. */
  summary?: string;
}

export interface Student {
  id: string;
  name: string;
  grade: string; // e.g. "고2"
  classroom: string; // 반, e.g. "3반"
  avatarColor: string;
  /** subjects the student is currently active in */
  focus: Subject[];
  /** rough overall progress 0..1 */
  progress: number;
  /** grit / self-directed learning index 0..100 */
  grit: number;
  /** open alerts requiring teacher attention */
  alert?: string;
}

// ---- Student detail (teacher view) ----

export interface SubjectProgress {
  subject: Subject;
  progress: number; // 0..1
  recentTopic: string;
}

export type AssignmentStatus = "graded" | "submitted" | "late" | "missing";

export interface Assignment {
  id: string;
  title: string;
  subject: Subject;
  due: string; // ISO-ish date, e.g. "2026-07-08"
  status: AssignmentStatus;
  score?: number; // present when graded
  max?: number;
  feedback?: string; // teacher's written feedback
}

export interface ExamResult {
  id: string;
  title: string;
  subject: Subject;
  date: string;
  achievement: number; // 0..100 (%)
  passed: boolean; // A-RED: 성취율 40% 기준
}

export interface CounselingRecord {
  id: string;
  date: string;
  kind: "학습" | "진로" | "정서" | "생활";
  teacher: string;
  note: string;
}

export interface StudentDetail {
  attendanceRate: number; // 0..1
  subjectProgress: SubjectProgress[];
  assignments: Assignment[];
  exams: ExamResult[];
  counseling: CounselingRecord[];
}

// ---- Havruta debate room ----

export interface Participant {
  id: string;
  name: string;
  /** cumulative speaking time in seconds within the current session */
  speakingSeconds: number;
  isSelf?: boolean;
  muted?: boolean;
}

export interface HavrutaRoom {
  id: string;
  topic: string;
  subject: Subject;
  capacity: number;
  participants: Participant[];
  status: "waiting" | "live" | "ended";
}

/** Realtime metric packet the backend pushes every ~30s. */
export interface GiniPacket {
  roomId: string;
  gini: number; // 0 (perfectly equal) .. 1 (one person dominates)
  threshold: number;
  /** participant the AI recommends handing the floor to */
  nudgeParticipantId?: string;
  intervene: boolean;
  ts: number;
}
