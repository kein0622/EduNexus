import Link from "next/link";
import {
  Network,
  MessagesSquare,
  ClipboardCheck,
  Compass,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: MessagesSquare,
    title: "평등한 하브루타 토론",
    desc: "30초 주기 지니계수 계산으로 대화 독점을 감지하고, AI가 소극적인 학생에게 발언권을 넘겨줍니다.",
  },
  {
    icon: Network,
    title: "지식 노드 맵 (DKT)",
    desc: "학생별 개념 숙련도를 노드 그래프로 시각화하여 선수 개념부터 결손을 진단합니다.",
  },
  {
    icon: ClipboardCheck,
    title: "A-RED 절대평가",
    desc: "준비됐을 때 응시하는 온디맨드 무작위 시험. 성취율 40% 기준 합/불만 판정합니다.",
  },
  {
    icon: Compass,
    title: "진로 큐레이션",
    desc: "5영역 40종 가치 진단으로 결정형·미결정형 학생 모두에게 최적 커리큘럼을 제안합니다.",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2 text-lg font-bold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            E
          </span>
          Edu<span className="-ml-2 text-primary">Nexus</span>
        </div>
        <nav className="flex items-center gap-2">
          <Link href="/login">
            <Button size="sm">
              로그인 / 시작하기 <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-6xl px-6 pb-16 pt-12 text-center">
        <span className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted-foreground">
          LLM과 제도 개선을 융합한 공교육 본질 회복 서비스
        </span>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          AI가 사람을 대체하지 않고,
          <br />
          <span className="text-primary">사람의 역량을 확장</span>하는 교실
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground">
          학생은 디지털 교재·AI 튜터·인강·대면 수업 중 스스로 학습 경로를
          선택하고, 하브루타 토론과 절대평가로 진짜 실력을 증명합니다. 교사는
          AI가 가공한 리포트로 1:1 멘토링에 집중합니다.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/login">
            <Button size="lg">
              학생으로 시작 <Network className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline">
              교사로 시작 <MessagesSquare className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-6 pb-24 sm:grid-cols-2">
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <div
              key={f.title}
              className="rounded-xl border border-border bg-surface p-6 shadow-sm"
            >
              <div className="mb-4 grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
