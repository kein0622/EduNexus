import Link from "next/link";
import {
  BookOpen,
  Bot,
  MonitorPlay,
  Users,
  Network,
  MessagesSquare,
  ArrowRight,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getKnowledgeNodes } from "@/lib/data";
import { serverUser } from "@/lib/api-server";

const paths = [
  { icon: BookOpen, label: "디지털 교재", desc: "AIDT 연계 자료" },
  { icon: Bot, label: "AI 튜터", desc: "GPT-4o 1:1 설명" },
  { icon: MonitorPlay, label: "인강", desc: "개념 강의 영상" },
  { icon: Users, label: "대면/비대면 수업", desc: "인간 교사 매칭" },
];

export default async function StudentHome() {
  const user = await serverUser();
  const knowledgeNodes = await getKnowledgeNodes(user?.username ?? "", "수학");
  const learning = knowledgeNodes.find((n) => n.status === "learning");
  return (
    <div className="min-h-screen">
      <PageHeader
        title="학습 홈"
        description="정민서 학생 · 고2 — 오늘의 학습 경로를 스스로 선택하세요."
      />
      <div className="space-y-6 p-6">
        <Card>
          <CardHeader>
            <CardTitle>학습 방식 선택</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {paths.map((p) => {
              const Icon = p.icon;
              return (
                <button
                  key={p.label}
                  className="flex flex-col items-start gap-2 rounded-xl border border-border p-4 text-left transition-colors hover:border-primary hover:bg-primary/5"
                >
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-semibold">{p.label}</span>
                  <span className="text-xs text-muted-foreground">
                    {p.desc}
                  </span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>이어서 학습하기</CardTitle>
            </CardHeader>
            <CardContent>
              {learning && (
                <div className="flex items-center justify-between">
                  <div>
                    <Badge tone="learning">학습중</Badge>
                    <p className="mt-2 font-semibold">{learning.title}</p>
                    <p className="text-sm text-muted-foreground">
                      숙련도 {Math.round(learning.mastery * 100)}%
                    </p>
                  </div>
                  <Link href="/student/knowledge-map">
                    <Button size="sm">
                      계속 <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>바로가기</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
              <Link href="/student/knowledge-map">
                <Button variant="secondary" className="w-full justify-start">
                  <Network className="h-4 w-4" /> 지식 노드 맵 보기
                </Button>
              </Link>
              <Link href="/havruta">
                <Button variant="secondary" className="w-full justify-start">
                  <MessagesSquare className="h-4 w-4" /> 하브루타 토론 참여
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
