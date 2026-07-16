"use client";

import { useCallback, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type NodeMouseHandler,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { KnowledgeNode } from "@/lib/types";
import { KnowledgeNodeCard } from "./knowledge-node";
import { NodeDetail } from "./node-detail";
import { layoutKnowledge, type KNodeData } from "./layout";

const nodeTypes = { knowledge: KnowledgeNodeCard };

const statusColor: Record<string, string> = {
  mastered: "var(--color-mastered)",
  learning: "var(--color-learning)",
  struggling: "var(--color-struggling)",
  locked: "var(--color-locked)",
};

export function KnowledgeMap({ nodes }: { nodes: KnowledgeNode[] }) {
  const { rfNodes, rfEdges } = useMemo(() => layoutKnowledge(nodes), [nodes]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const byId = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const selected = selectedId ? byId.get(selectedId) ?? null : null;

  const onNodeClick: NodeMouseHandler = useCallback((_, node) => {
    setSelectedId(node.id);
  }, []);

  const prereqTitles = useMemo(() => {
    if (!selected) return [];
    return selected.prerequisites
      .map((p) => byId.get(p)?.title)
      .filter((t): t is string => Boolean(t));
  }, [selected, byId]);

  return (
    <div className="flex h-full min-h-0 flex-1">
      <div className="relative flex-1">
        <ReactFlow<Node<KNodeData>>
          nodes={rfNodes}
          edges={rfEdges}
          nodeTypes={nodeTypes}
          onNodeClick={onNodeClick}
          fitView
          fitViewOptions={{ padding: 0.25 }}
          proOptions={{ hideAttribution: true }}
          minZoom={0.3}
          maxZoom={1.5}
        >
          <Background gap={20} color="var(--color-border)" />
          <Controls
            showInteractive={false}
            className="!border-border !bg-surface"
          />
          <MiniMap
            pannable
            zoomable
            className="!border !border-border !bg-surface"
            nodeColor={(n) =>
              statusColor[(n.data as KNodeData).node.status] ??
              "var(--color-locked)"
            }
          />
        </ReactFlow>

        <Legend />
      </div>

      {selected && (
        <NodeDetail
          node={selected}
          prereqTitles={prereqTitles}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}

function Legend() {
  const items = [
    { label: "숙련", color: "var(--color-mastered)" },
    { label: "학습중", color: "var(--color-learning)" },
    { label: "결손 위험", color: "var(--color-struggling)" },
    { label: "잠김", color: "var(--color-locked)" },
  ];
  return (
    <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-3 rounded-lg border border-border bg-surface/90 px-3 py-2 text-xs backdrop-blur">
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: i.color }}
          />
          {i.label}
        </span>
      ))}
    </div>
  );
}
