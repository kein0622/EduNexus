import Link from "next/link";
import {
  AlertTriangle,
  TrendingUp,
  Users,
  MessagesSquare,
  ChevronRight,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getStudents } from "@/lib/data";

function Stat({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div
          className="grid h-11 w-11 place-items-center rounded-lg"
          style={{ background: `${tone}1a`, color: tone }}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-2xl font-bold tabular-nums">{value}</p>
          <p className="text-sm text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default async function TeacherDashboard() {
  const students = await getStudents();
  const alerts = students.filter((s) => s.alert);
  const avgGrit = Math.round(
    students.reduce((a, s) => a + s.grit, 0) / students.length,
  );

  return (
    <div className="min-h-screen">
      <PageHeader
        title="교사 대시보드"
        description="2학년 3반 · AI가 가공한 KEDI/DKT 리포트로 개입이 필요한 학생을 우선 확인하세요."
      />
      <div className="space-y-6 p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat
            icon={Users}
            label="담당 학생"
            value={`${students.length}명`}
            tone="#4f46e5"
          />
          <Stat
            icon={AlertTriangle}
            label="개입 필요 알림"
            value={`${alerts.length}건`}
            tone="#f43f5e"
          />
          <Stat
            icon={TrendingUp}
            label="평균 그릿(Grit)"
            value={`${avgGrit}`}
            tone="#10b981"
          />
          <Stat
            icon={MessagesSquare}
            label="진행중 하브루타"
            value="1방"
            tone="#0ea5e9"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>학생 현황</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {students.map((s) => (
                <Link
                  key={s.id}
                  href={`/teacher/students/${s.id}`}
                  className="flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:border-primary/40 hover:bg-surface-muted"
                >
                  <div
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold text-white"
                    style={{ background: s.avatarColor }}
                  >
                    {s.name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{s.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {s.grade} {s.classroom}
                      </span>
                      {s.focus.map((f) => (
                        <Badge key={f}>{f}</Badge>
                      ))}
                    </div>
                    {s.alert ? (
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-struggling">
                        <AlertTriangle className="h-3 w-3" /> {s.alert}
                      </p>
                    ) : (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        진도 {Math.round(s.progress * 100)}% · 그릿 {s.grit}
                      </p>
                    )}
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </Link>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>실시간 알림</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {alerts.map((s) => (
                <Link
                  key={s.id}
                  href={`/teacher/students/${s.id}`}
                  className="block rounded-lg border border-struggling/30 bg-struggling/5 p-3 transition-colors hover:bg-struggling/10"
                >
                  <p className="text-sm font-semibold">{s.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {s.alert}
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-struggling">
                    지식 노드 맵으로 진단 →
                  </p>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
