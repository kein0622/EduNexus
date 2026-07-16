import type { Edge, Node } from "@xyflow/react";
import type { KnowledgeNode } from "@/lib/types";

export interface KNodeData extends Record<string, unknown> {
  node: KnowledgeNode;
}

const COL_GAP = 260;
const ROW_GAP = 130;

/**
 * Assigns each node a "depth" = longest prerequisite chain to a root,
 * then lays nodes out in columns by depth and spreads them vertically.
 */
export function layoutKnowledge(nodes: KnowledgeNode[]): {
  rfNodes: Node<KNodeData>[];
  rfEdges: Edge[];
} {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const depthCache = new Map<string, number>();

  function depth(id: string, seen = new Set<string>()): number {
    if (depthCache.has(id)) return depthCache.get(id)!;
    if (seen.has(id)) return 0; // guard against cycles
    seen.add(id);
    const n = byId.get(id);
    if (!n || n.prerequisites.length === 0) {
      depthCache.set(id, 0);
      return 0;
    }
    const d = 1 + Math.max(...n.prerequisites.map((p) => depth(p, seen)));
    depthCache.set(id, d);
    return d;
  }

  const columns = new Map<number, KnowledgeNode[]>();
  for (const n of nodes) {
    const d = depth(n.id);
    if (!columns.has(d)) columns.set(d, []);
    columns.get(d)!.push(n);
  }

  const rfNodes: Node<KNodeData>[] = [];
  for (const [d, colNodes] of [...columns.entries()].sort((a, b) => a[0] - b[0])) {
    const totalHeight = (colNodes.length - 1) * ROW_GAP;
    colNodes.forEach((n, i) => {
      rfNodes.push({
        id: n.id,
        type: "knowledge",
        position: { x: d * COL_GAP, y: i * ROW_GAP - totalHeight / 2 },
        data: { node: n },
      });
    });
  }

  const rfEdges: Edge[] = [];
  for (const n of nodes) {
    for (const p of n.prerequisites) {
      rfEdges.push({
        id: `${p}->${n.id}`,
        source: p,
        target: n.id,
        animated: n.status === "learning" || n.status === "struggling",
        style: {
          stroke: "var(--color-border)",
          strokeWidth: 2,
        },
      });
    }
  }

  return { rfNodes, rfEdges };
}
