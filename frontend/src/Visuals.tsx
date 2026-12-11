import { useMemo } from "react";
import {
  ReactFlow,
  Controls,
  Background,
  MarkerType,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Run } from "./api";
export function ConceptGraph({
  labels,
  selected,
  select,
}: {
  labels: string[];
  selected: number;
  select: (i: number) => void;
}) {
  const nodes: Node[] = labels.map((text, i) => ({
    id: String(i),
    data: { label: text },
    position: { x: i === 1 ? 120 : 0, y: i * 100 },
    style: {
      background: i === selected ? "#234638" : "#fffdf8",
      color: i === selected ? "white" : "#234638",
      border: "1px solid #778d70",
      padding: 13,
      fontSize: 14,
      width: 180,
    },
    ariaLabel: text,
  }));
  const edges = [0, 1].map((i) => ({
    id: "e" + i,
    source: String(i),
    target: String(i + 1),
    markerEnd: { type: MarkerType.ArrowClosed },
    style: { stroke: "#73856b", strokeWidth: 2 },
  }));
  return (
    <div className="conceptgraph">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        nodesDraggable={false}
        nodesConnectable={false}
        onNodeClick={(_, node) => select(Number(node.id))}
      >
        <Background color="#bac5af" gap={18} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
export function StrategyChart({ runs }: { runs: Run[] }) {
  const data = useMemo(
    () =>
      ["visual", "steps"].map((m) => {
        const records = runs.filter((r) => r.method === m);
        return {
          name: m === "visual" ? "Visual trace" : "Steps",
          completed: records.length,
          revision: records.filter(
            (r) => r.recommendation === "Spaced revision",
          ).length,
        };
      }),
    [runs],
  );
  if (!runs.length) return null;
  return (
    <figure className="chart">
      <figcaption>
        Completed trials and sessions reaching spaced revision
      </figcaption>
      <ResponsiveContainer width="100%" height={170}>
        <BarChart data={data}>
          <XAxis dataKey="name" />
          <YAxis width={30} allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="completed" name="Completed trials" fill="#b7c8aa" />
          <Bar dataKey="revision" name="Reached revision" fill="#365c42" />
        </BarChart>
      </ResponsiveContainer>
    </figure>
  );
}
