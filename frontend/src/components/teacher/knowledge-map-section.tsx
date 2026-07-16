import { Network, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { KnowledgeMap } from "@/components/knowledge-map/knowledge-map";
import type { KnowledgeNode } from "@/lib/types";

/**
 * 교사가 보는 학생별 DKT 지식 마스터리 (PRD 2.3 / FR-06).
 *
 * 학생용 전체화면 맵과 달리, 교사는 "어디가 결손인지"를 먼저 알아야 하므로
 * 결손 노드를 상단에 먼저 요약하고 맵은 그 근거로 배치한다.
 */
export function KnowledgeMapSection({
  nodes,
  studentName,
}: {
  nodes: KnowledgeNode[];
  studentName: string;
}) {
  const mastered = nodes.filter((n) => n.status === "mastered").length;
  const struggling = nodes.filter((n) => n.status === "struggling");

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Network className="h-4 w-4 text-primary" /> 지식 노드 맵 (DKT)
          <span className="ml-auto flex items-center gap-2">
            <Badge tone="mastered">
              {mastered}/{nodes.length} 숙련
            </Badge>
            {struggling.length > 0 && (
              <Badge tone="struggling">{struggling.length} 결손</Badge>
            )}
          </span>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        {nodes.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            아직 지식 추적 데이터가 없습니다.
          </p>
        ) : (
          <>
            {struggling.length > 0 && (
              <div className="rounded-lg border border-struggling/30 bg-struggling/5 p-3">
                <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-struggling">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {studentName} 학생의 결손 개념 — 상담 시 우선 확인
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {struggling.map((n) => (
                    <span
                      key={n.id}
                      className="rounded-md border border-struggling/30 bg-surface px-2 py-1 text-xs"
                    >
                      {n.title}
                      <span className="ml-1.5 font-mono text-muted-foreground">
                        {Math.round(n.mastery * 100)}%
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 맵은 전체화면용이라 교사 화면에서는 높이를 고정해 카드 안에 가둔다 */}
            <div className="h-[420px] overflow-hidden rounded-lg border border-border">
              <KnowledgeMap nodes={nodes} />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
