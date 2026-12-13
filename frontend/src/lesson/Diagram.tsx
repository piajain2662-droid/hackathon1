import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Info } from "lucide-react";
import type { Diagram as D } from "../api";

const NW = 184, NH = 74, GX = 78, GY = 64, PAD = 28;
const FILLS = ["#FFFFFF", "#E8EBFF", "#DDF6EA", "#F0E9FF", "#FFF6C7", "#E0F4FD"];

type Pos = { x: number; y: number; layer: number };
type Layout = { w: number; h: number; pos: Record<string, Pos>; back: Set<string>; curved: boolean };

function layered(d: D): { depth: Record<string, number>; back: Set<string> } {
  const ids = d.nodes.map((n) => n.id);
  const out: Record<string, string[]> = Object.fromEntries(ids.map((i) => [i, []]));
  d.edges.forEach((e) => out[e.source]?.push(e.target));
  const back = new Set<string>();
  const state: Record<string, number> = {};
  const visit = (u: string) => {
    state[u] = 1;
    for (const v of out[u]) {
      if (state[v] === 1) back.add(`${u}>${v}`);
      else if (!state[v]) visit(v);
    }
    state[u] = 2;
  };
  const indeg: Record<string, number> = Object.fromEntries(ids.map((i) => [i, 0]));
  d.edges.forEach((e) => { if (indeg[e.target] !== undefined) indeg[e.target]++; });
  ids.filter((i) => indeg[i] === 0).forEach((i) => !state[i] && visit(i));
  ids.forEach((i) => !state[i] && visit(i));
  const depth: Record<string, number> = Object.fromEntries(ids.map((i) => [i, 0]));
  if (!d.edges.length) { ids.forEach((i, k) => (depth[i] = k)); return { depth, back }; }
  for (let iter = 0; iter < ids.length; iter++) {
    let changed = false;
    d.edges.forEach((e) => {
      if (back.has(`${e.source}>${e.target}`) || depth[e.target] === undefined) return;
      if (depth[e.target] < depth[e.source] + 1) { depth[e.target] = depth[e.source] + 1; changed = true; }
    });
    if (!changed) break;
  }
  return { depth, back };
}

function layout(d: D): Layout {
  const n = d.nodes.length;
  const pos: Record<string, Pos> = {};
  if (d.kind === "cycle") {
    const r = Math.max(150, (n * (NW + 30)) / (2 * Math.PI));
    const w = 2 * r + NW + PAD * 2, h = 2 * r + NH + PAD * 2;
    d.nodes.forEach((node, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      pos[node.id] = { x: w / 2 + r * Math.cos(a) - NW / 2, y: h / 2 + r * Math.sin(a) - NH / 2, layer: i };
    });
    return { w, h, pos, back: new Set(), curved: true };
  }
  if (d.kind === "compare") {
    const indeg: Record<string, number> = {};
    d.edges.forEach((e) => (indeg[e.target] = (indeg[e.target] ?? 0) + 1));
    const heads = d.nodes.filter((x) => !indeg[x.id]);
    const cols = heads.map((h) => [h.id, ...d.edges.filter((e) => e.source === h.id).map((e) => e.target)]);
    const rows = Math.max(...cols.map((c) => c.length));
    const w = cols.length * NW + (cols.length - 1) * GX + PAD * 2, h = rows * NH + (rows - 1) * GY + PAD * 2;
    cols.forEach((col, ci) => col.forEach((id, ri) => { pos[id] = { x: PAD + ci * (NW + GX), y: PAD + ri * (NH + GY), layer: ri === 0 ? ci : ci }; }));
    d.nodes.forEach((x, i) => { if (!pos[x.id]) pos[x.id] = { x: PAD + i * (NW + GX), y: h - PAD - NH, layer: 0 }; });
    return { w, h, pos, back: new Set(), curved: false };
  }
  const { depth, back } = layered(d);
  const layers: string[][] = [];
  d.nodes.forEach((x) => { (layers[depth[x.id]] ??= []).push(x.id); });
  const L = layers.filter(Boolean);
  const linear = L.every((l) => l.length === 1);
  if (d.kind === "flow" && linear && L.length > 4) {
    const per = 3, rows = Math.ceil(L.length / per);
    const w = per * NW + (per - 1) * GX + PAD * 2, h = rows * NH + (rows - 1) * GY + PAD * 2;
    L.forEach(([id], i) => {
      const r = Math.floor(i / per), c = i % per, cc = r % 2 ? per - 1 - c : c;
      pos[id] = { x: PAD + cc * (NW + GX), y: PAD + r * (NH + GY), layer: i };
    });
    return { w, h, pos, back, curved: false };
  }
  const horizontal = d.kind === "flow" && L.length <= 4;
  const maxW = Math.max(...L.map((l) => l.length));
  if (horizontal) {
    const w = L.length * NW + (L.length - 1) * GX + PAD * 2, h = maxW * NH + (maxW - 1) * GY * 0.6 + PAD * 2;
    L.forEach((ids, li) => {
      const colH = ids.length * NH + (ids.length - 1) * GY * 0.6;
      ids.forEach((id, k) => (pos[id] = { x: PAD + li * (NW + GX), y: (h - colH) / 2 + k * (NH + GY * 0.6), layer: li }));
    });
    return { w, h, pos, back, curved: false };
  }
  const w = maxW * NW + (maxW - 1) * GX * 0.5 + PAD * 2, h = L.length * NH + (L.length - 1) * GY + PAD * 2;
  L.forEach((ids, li) => {
    const rowW = ids.length * NW + (ids.length - 1) * GX * 0.5;
    ids.forEach((id, k) => (pos[id] = { x: (w - rowW) / 2 + k * (NW + GX * 0.5), y: PAD + li * (NH + GY), layer: li }));
  });
  return { w, h, pos, back, curved: false };
}

function edgePoint(from: Pos, to: Pos) {
  const cx = from.x + NW / 2, cy = from.y + NH / 2;
  const tx = to.x + NW / 2, ty = to.y + NH / 2;
  const dx = tx - cx, dy = ty - cy;
  const sx = Math.abs(dx) / (NW / 2 + 6), sy = Math.abs(dy) / (NH / 2 + 6);
  const s = Math.max(sx, sy) || 1;
  return { x: cx + dx / s, y: cy + dy / s };
}

export function Diagram({ d }: { d: D }) {
  const L = useMemo(() => layout(d), [d]);
  const [sel, setSel] = useState<string | null>(d.nodes[0]?.id ?? null);
  const selected = d.nodes.find((x) => x.id === sel);
  const W = Math.max(L.w, 560);
  const offX = (W - L.w) / 2;
  return (
    <div className="stack">
      <div className="diagram-wrap">
        <svg viewBox={`0 0 ${W} ${L.h}`} role="img" aria-label={d.title}>
          <defs>
            <marker id="arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="#161A33" />
            </marker>
          </defs>
          <g transform={`translate(${offX},0)`}>
            {d.edges.map((e, i) => {
              const a = L.pos[e.source], b = L.pos[e.target];
              if (!a || !b) return null;
              const p1 = edgePoint(a, b), p2 = edgePoint(b, a);
              const isBack = L.back.has(`${e.source}>${e.target}`);
              let path = `M${p1.x},${p1.y} L${p2.x},${p2.y}`;
              let mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
              if (L.curved || isBack) {
                const cx = L.w / 2, cy = L.h / 2;
                const nx = mx - cx, ny = my - cy, len = Math.hypot(nx, ny) || 1;
                const push = isBack ? 90 : 40;
                const qx = mx + (nx / len) * push, qy = my + (ny / len) * push;
                path = `M${p1.x},${p1.y} Q${qx},${qy} ${p2.x},${p2.y}`;
                mx = 0.25 * p1.x + 0.5 * qx + 0.25 * p2.x; my = 0.25 * p1.y + 0.5 * qy + 0.25 * p2.y;
              }
              return (
                <g key={i}>
                  <motion.path d={path} fill="none" stroke="#161A33" strokeWidth={2.2} strokeDasharray={isBack ? "6 6" : undefined}
                    markerEnd="url(#arr)" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.25 + i * 0.08 }} />
                  {e.label && (
                    <g transform={`translate(${mx},${my})`}>
                      <rect x={-e.label.length * 3.6 - 8} y={-11} width={e.label.length * 7.2 + 16} height={22} rx={11} fill="#FFE14D" />
                      <text textAnchor="middle" dy="4.5" fontSize="12.5" fontWeight="700" fill="#161A33" fontFamily="Atkinson Hyperlegible, sans-serif">{e.label}</text>
                    </g>
                  )}
                </g>
              );
            })}
            {d.nodes.map((node, i) => {
              const p = L.pos[node.id];
              if (!p) return null;
              return (
                <motion.g key={node.id} className={"dnode" + (sel === node.id ? " sel" : "")} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }} onClick={() => setSel(node.id)} tabIndex={0} role="button" aria-label={node.label}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSel(node.id); } }}>
                  <foreignObject x={p.x} y={p.y} width={NW} height={NH}>
                    <div className="box" style={{ background: sel === node.id ? undefined : FILLS[p.layer % FILLS.length] }}>{node.label}</div>
                  </foreignObject>
                </motion.g>
              );
            })}
          </g>
        </svg>
      </div>
      {selected && (
        <div className="detail-pop" aria-live="polite">
          <Info size={20} style={{ flex: "none", marginTop: 2 }} />
          <div><b>{selected.label}.</b> {selected.detail || "Tap other boxes to explore how the parts connect."}</div>
        </div>
      )}
    </div>
  );
}
