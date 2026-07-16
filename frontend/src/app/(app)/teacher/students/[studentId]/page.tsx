import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  AlertTriangle,
  CalendarCheck,
  TrendingUp,
  ClipboardCheck,
  MessagesSquare,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getStudent, getStudentDetail, getKnowledgeNodes } from "@/lib/data";
import { CounselingSection } from "@/components/teacher/counseling-section";
import { AssignmentSection } from "@/components/teacher/assignment-section";
import { KnowledgeMapSection } from "@/components/teacher/knowledge-map-section";

function StatChip({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof TrendingUp;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <div>
        <p className="text-sm font-bold leading-none tabular-nums">{value}</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  const [student, detail, knowledgeNodes] = await Promise.all([
    getStudent(studentId),
    getStudentDetail(studentId),
    getKnowledgeNodes(studentId, "수학"),
  ]);
  if (!student || !detail) notFound();

  return (
    <div className="min-h-screen">
      {/* header */}
      <div className="border-b border-border px-6 py-5">
        <Link
          href="/teacher"
          className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> 교사 대시보드
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="grid h-14 w-14 shrink-0 place-items-center rounded-full text-xl font-bold text-white"
              style={{ background: student.avatarColor }}
            >
              {student.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold">{student.name}</h1>
                <span className="text-sm text-muted-foreground">
                  {student.grade} {student.classroom}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {student.focus.map((f) => (
                  <Badge key={f} tone="primary">
                    {f}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <StatChip
              icon={TrendingUp}
              label="전체 진도"
              value={`${Math.round(student.progress * 100)}%`}
            />
            <StatChip icon={TrendingUp} label="그릿(Grit)" value={`${student.grit}`} />
            <StatChip
              icon={CalendarCheck}
              label="출석률"
              value={`${Math.round(detail.attendanceRate * 100)}%`}
            />
            <Button size="md">
              <MessagesSquare className="h-4 w-4" /> 1:1 멘토링 예약
            </Button>
          </div>
        </div>

        {student.alert && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-struggling/30 bg-struggling/5 px-3 py-2 text-sm text-struggling">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {student.alert}
          </div>
        )}
      </div>

      {/* body */}
      <div className="grid gap-6 p-6 lg:grid-cols-2">
        {/* 수업 진행률 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" /> 과목별 수업 진행률
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {detail.subjectProgress.map((sp) => (
              <div key={sp.subject}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <Badge tone="primary">{sp.subject}</Badge>
                    <span className="text-xs text-muted-foreground">
                      {sp.recentTopic}
                    </span>
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums">
                    {Math.round(sp.progress * 100)}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${sp.progress * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* A-RED 시험 점수 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-primary" /> A-RED 시험 점수
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {detail.exams.length === 0 && (
              <p className="py-4 text-center text-sm text-muted-foreground">
                아직 응시한 시험이 없습니다.
              </p>
            )}
            {detail.exams.map((e) => (
              <div
                key={e.id}
                className="flex items-center justify-between rounded-lg border border-border p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{e.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {e.subject} · {e.date}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold tabular-nums">
                    {e.achievement}%
                  </span>
                  <Badge tone={e.passed ? "mastered" : "struggling"}>
                    {e.passed ? "합격" : "불합격"}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* 지식 노드 맵 (DKT 마스터리) */}
        <KnowledgeMapSection nodes={knowledgeNodes} studentName={student.name} />

        {/* 과제 제출 현황 (채점/피드백 입력) */}
        <AssignmentSection studentId={studentId} initial={detail.assignments} />

        {/* 면담 기록 (추가 가능) */}
        <CounselingSection studentId={studentId} initial={detail.counseling} />
      </div>
    </div>
  );
}
