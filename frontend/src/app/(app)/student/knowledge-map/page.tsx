import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { KnowledgeMap } from "@/components/knowledge-map/knowledge-map";
import { getKnowledgeNodes } from "@/lib/data";
import { serverUser } from "@/lib/api-server";

export default async function KnowledgeMapPage() {
  const user = await serverUser();
  const knowledgeNodes = await getKnowledgeNodes(user?.username ?? "", "수학");
  const mastered = knowledgeNodes.filter((n) => n.status === "mastered").length;
  const total = knowledgeNodes.length;

  return (
    <div className="flex h-screen flex-col">
      <PageHeader
        title="지식 노드 맵"
        description="수학 · 정민서 학생 — 개념 간 선수 관계와 DKT 숙련도를 한눈에."
        action={
          <div className="flex items-center gap-2">
            <Badge tone="mastered">
              {mastered}/{total} 숙련
            </Badge>
          </div>
        }
      />
      <KnowledgeMap nodes={knowledgeNodes} />
    </div>
  );
}
