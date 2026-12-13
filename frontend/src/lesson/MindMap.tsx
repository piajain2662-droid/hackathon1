import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import type { MindMap as M } from "../api";

const COLORS = ["#2f7d5b", "#c2410c", "#0f766e", "#a16207", "#be123c", "#475569"];
const SOFT = ["#E8EBFF", "#DDF6EA", "#F0E9FF", "#FFE7E6", "#E0F4FD", "#FFF1D6"];
const W = 1000, H = 720, CX = 500, CY = 360, R1 = 175, R2 = 318;

function useNarrow() {
  const [n, setN] = useState(() => window.innerWidth < 680);
  useEffect(() => { const f = () => setN(window.innerWidth < 680); window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
  return n;
}

export function MindMap({ m }: { m: M }) {
  const [open, setOpen] = useState<Set<number>>(new Set());
  const narrow = useNarrow();
  const toggle = (i: number) => setOpen((s) => { const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); return n; });
  const all = open.size === m.branches.length;
  const controls = (
    <div className="row between">
      <span className="faint">Tap a branch to open its ideas.</span>
      <button className="link" onClick={() => setOpen(all ? new Set() : new Set(m.branches.map((_, i) => i)))}>{all ? "Collapse all" : "Expand all"}</button>
    </div>
  );
  if (narrow) {
    return (
      <div className="stack">
        {controls}
        <div style={{ padding: "0.8rem 1rem", borderRadius: 999, background: "var(--ink)", color: "#fff", textAlign: "center", fontFamily: "var(--display)", fontWeight: 800 }}>{m.center}</div>
        {m.branches.map((b, i) => (
          <div key={i} style={{ borderLeft: `4px solid ${COLORS[i % 6]}`, paddingLeft: "0.8rem" }}>
            <button className="link" style={{ color: COLORS[i % 6] }} onClick={() => toggle(i)} aria-expanded={open.has(i)}>
              <ChevronRight size={16} style={{ transform: open.has(i) ? "rotate(90deg)" : "none", transition: "transform .2s" }} />{b.label}
            </button>
            {open.has(i) && <div className="chips" style={{ marginTop: 6 }}>{b.children.map((c) => <span key={c} className="tag grey">{c}</span>)}</div>}
          </div>
        ))}
      </div>
    );
  }
  const B = m.branches.length;
  return (
    <div className="stack">
      {controls}
      <div className="mind-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Mind map of ${m.center}`}>
          {m.branches.map((b, i) => {
            const a = -Math.PI / 2 + (i * 2 * Math.PI) / B;
            const bx = CX + R1 * Math.cos(a) * 1.25, by = CY + R1 * Math.sin(a);
            const k = b.children.length;
            const spread = Math.min(0.34, ((2 * Math.PI) / B) * 0.78 / Math.max(1, k - 1));
            return (
              <g key={i}>
                <motion.path d={`M${CX},${CY} Q${(CX + bx) / 2 + 20 * Math.sin(a)},${(CY + by) / 2 - 20 * Math.cos(a)} ${bx},${by}`} stroke={COLORS[i % 6]} strokeWidth={5} fill="none" strokeLinecap="round"
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.1 + i * 0.07 }} />
                <AnimatePresence>
                  {open.has(i) && b.children.map((c, j) => {
                    const ca = a + (j - (k - 1) / 2) * spread;
                    const lx = CX + R2 * Math.cos(ca) * 1.28, ly = CY + R2 * Math.sin(ca) * 0.98;
                    const cw = Math.min(150, 34 + c.length * 7.2);
                    return (
                      <motion.g key={c + j} className="mnode mleaf" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}
                        transition={{ delay: j * 0.05 }} style={{ transformOrigin: `${bx}px ${by}px` }}>
                        <path d={`M${bx},${by} L${lx},${ly}`} stroke={COLORS[i % 6]} strokeWidth={2} strokeOpacity={0.5} fill="none" />
                        <foreignObject x={lx - cw / 2} y={ly - 17} width={cw} height={34}><div className="pill">{c}</div></foreignObject>
                      </motion.g>
                    );
                  })}
                </AnimatePresence>
                <g className="mnode" onClick={() => toggle(i)} role="button" tabIndex={0} aria-expanded={open.has(i)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(i); } }}>
                  <foreignObject x={bx - 82} y={by - 22} width={164} height={44}>
                    <div className="pill" style={{ background: SOFT[i % 6], border: `2.5px solid ${COLORS[i % 6]}`, color: "#161A33" }}>
                      {b.label}{!open.has(i) && b.children.length ? ` +${b.children.length}` : ""}
                    </div>
                  </foreignObject>
                </g>
              </g>
            );
          })}
          <g className="mnode mcenter">
            <foreignObject x={CX - 100} y={CY - 32} width={200} height={64}><div className="pill">{m.center}</div></foreignObject>
          </g>
        </svg>
      </div>
    </div>
  );
}
