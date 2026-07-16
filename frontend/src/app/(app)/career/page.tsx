import { PageHeader } from "@/components/page-header";
import { CareerCuration } from "@/components/career/career-curation";

export default function CareerPage() {
  return (
    <div className="min-h-screen">
      <PageHeader
        title="진로 큐레이션"
        description="결정형·미결정형 학생별 최적화 커리큘럼 큐레이션과 5영역 40종 가치 진단."
      />
      <CareerCuration />
    </div>
  );
}
