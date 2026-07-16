import { PageHeader } from "@/components/page-header";
import { AredExam } from "@/components/ared/ared-exam";

export default function TestPage() {
  return (
    <div className="min-h-screen">
      <PageHeader
        title="A-RED 절대평가"
        description="AI 온디맨드 무작위 절대평가 — 준비됐을 때 응시하고 성취율 40% 기준으로 합/불을 판정합니다."
      />
      <AredExam />
    </div>
  );
}
