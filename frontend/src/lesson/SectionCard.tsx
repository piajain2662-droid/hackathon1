import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { ArrowRight, Check, ChevronDown, X } from "lucide-react";
import type { QuickCheck as QC, Section, Visual } from "../api";
import { sfx } from "../fx";

const TINTS = ["#2f7d5b", "#c2410c", "#0f766e", "#a16207", "#be123c", "#475569"];
const tint = (i: number) => ({ ["--tc" as any]: TINTS[i % TINTS.length] });

const PTINTS = TINTS;
const EMO = /^(\p{Extended_Pictographic}(\uFE0F|\u200D\p{Extended_Pictographic})*)\s*/u;

export function SectionVisual({ v, active, onPick }: { v: Visual; active?: number | null; onPick?: (i: number) => void }) {
  if (v.kind === "timeline") {
    return <div className="sv-timeline">{v.items.map((it, i) => (
      <motion.div key={i} className="sv-tl" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.09 }}>
        <b><span className="sv-emoji">{it.icon}</span>{it.label}</b>{it.text && <span className="muted">{it.text}</span>}
      </motion.div>))}</div>;
  }
  if (v.kind === "myth") {
    const [m, f] = [v.items[0], v.items[1] ?? v.items[0]];
    return <div className="sv-myth">
      <motion.div className="myth" initial={{ opacity: 0, rotate: -2 }} animate={{ opacity: 1, rotate: 0 }}><span className="mono-label">❌ Myth</span><b>{m.label}</b>{m.text && <span>{m.text}</span>}</motion.div>
      <motion.div className="fact" initial={{ opacity: 0, rotate: 2 }} animate={{ opacity: 1, rotate: 0 }} transition={{ delay: 0.15 }}><span className="mono-label">✅ Fact</span><b>{f.label}</b>{f.text && <span>{f.text}</span>}</motion.div>
    </div>;
  }
  if (v.kind === "cycle") {
    const n = v.items.length;
    return <div className="sv-cycle"><div className="ring-line" />{v.items.map((it, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      return <motion.div key={i} className="cnode" style={{ left: `${50 + 31 * Math.cos(a)}%`, top: `${50 + 31 * Math.sin(a)}%`, ...tint(i) }}
        initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}><span className="sv-emoji">{it.icon}</span><b>{it.label}</b></motion.div>;
    })}</div>;
  }
  if (v.kind === "bars") {
    const nums = v.items.map((it) => parseFloat(String(it.text).replace(/[^0-9.]/g, "")) || 0);
    const max = Math.max(...nums, 1);
    return <div className="sv-bars">{v.items.map((it, i) => (
      <div key={i} className="sv-bar"><span className="sv-emoji" style={{ fontSize: "1.3rem" }}>{it.icon}</span>
        <div className="track"><div className="lbl"><b>{it.label}</b><span className="muted">{it.text}</span></div>
          <motion.div className="fill" initial={{ width: 0 }} animate={{ width: `${Math.max(6, (100 * nums[i]) / max)}%` }} transition={{ duration: 0.7, delay: i * 0.1 }} /></div></div>))}</div>;
  }
  if (v.kind === "stat") {
    const it = v.items[0];
    return (
      <div className="sv-stat">
        <span className="sv-emoji" aria-hidden="true">{it.icon}</span>
        <div><div className="sv-big">{it.label}</div><div className="muted">{it.text}</div></div>
      </div>
    );
  }
  if (v.kind === "steps") {
    return (
      <div className="sv-steps">
        {v.items.map((it, i) => (
          <motion.div key={i} className="sv-step" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <div className="sv-tile" style={tint(i)}>
              <span className="sv-emoji" aria-hidden="true">{it.icon}</span><b>{it.label}</b>{it.text && <span className="faint">{it.text}</span>}
            </div>
            {i < v.items.length - 1 && <ArrowRight className="sv-arrow" size={20} />}
          </motion.div>
        ))}
      </div>
    );
  }
  return (
    <div className={(v.kind === "compare" ? "sv-compare" : "sv-icons") + (onPick ? " pickable" : "")}>
      {v.items.map((it, i) => (
        <motion.button type="button" key={i} className={"sv-tile" + (active === i ? " on" : active != null ? " dim" : "")} style={tint(i)}
          onClick={() => onPick?.(i)} aria-pressed={active === i} tabIndex={onPick ? 0 : -1}
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} whileHover={onPick ? { y: -2 } : undefined}>
          <span className="sv-emoji" aria-hidden="true">{it.icon}</span><b>{it.label}</b>{it.text && <span className="muted">{it.text}</span>}
        </motion.button>
      ))}
    </div>
  );
}

function QuickCheckBox({ c }: { c: QC }) {
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState<string | null>(null);
  if (!open) return <button className="qc-open" onClick={() => setOpen(true)}><span>Quick check</span><span className="faint">optional</span><ChevronDown size={16} /></button>;
  const right = pick === c.answer;
  return (
    <div className="qc">
      <b>{c.prompt}</b>
      <div className="row" style={{ gap: 8 }}>
        {c.options.map((o) => (
          <button key={o} className={"chip qc-opt" + (pick ? (o === c.answer ? " right" : o === pick ? " wrong" : "") : "")} disabled={!!pick}
            onClick={() => { setPick(o); o === c.answer ? sfx.right() : sfx.wrong(); }}>{o}</button>
        ))}
      </div>
      {pick && <p className={right ? "qc-ok" : "qc-no"}>{right ? <Check size={16} /> : <X size={16} />}{right ? "Right! " : "Not quite. "}{c.why}</p>}
    </div>
  );
}

export function SectionCard({ s, playful = false }: { s: Section; playful?: boolean }) {
  const [active, setActive] = useState<number | null>(null);
  const [got, setGot] = useState<Set<number>>(new Set());
  const tiles = !!s.visual && (s.visual.kind === "icons" || s.visual.kind === "compare");
  const linked = tiles && s.visual!.items.length > 0;
  // Which point each card is about: the one sharing the most words with the card (ignoring short words).
  const match = useMemo(() => {
    if (!linked) return [] as (number | null)[];
    const words = (t: string) => new Set(t.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 2).map((w) => w.replace(/s$/, "")));
    const pts = s.points.map(words);
    return s.visual!.items.map((it) => {
      const w = words(`${it.label} ${it.text ?? ""}`);
      let best: number | null = null, top = 0;
      pts.forEach((p, i) => { const n = [...w].filter((x) => p.has(x)).length; if (n > top) { top = n; best = i; } });
      return best;
    });
  }, [s, linked]);
  const focusPoint = active !== null ? match[active] ?? null : null;
  const pick = (i: number) => setActive((a) => (a === i ? null : i));
  const toggle = (i: number) => {
    const n = new Set(got);
    if (n.has(i)) n.delete(i); else { n.add(i); sfx.flip(); }
    setGot(n);
    if (linked) { const card = match.indexOf(i); setActive(card >= 0 ? card : null); }
  };
  return (
    <div className="stack sec">
      <h2>{s.heading}</h2>
      <div className={"sec-layout" + (!s.visual ? " no-visual" : " stacked")}>
        {s.visual && <SectionVisual v={s.visual} active={linked ? active : undefined} onPick={linked ? pick : undefined} />}
        <div className="points">
          {s.points.map((p, i) => {
            const m = p.match(EMO);
            const on = got.has(i);
            const focus = focusPoint !== null ? (focusPoint === i ? " focus" : " faded") : "";
            return (
              <motion.button type="button" key={i} className={"point" + (m && playful ? " has-emo" : "") + (on ? " got" : "") + focus}
                onClick={() => toggle(i)} aria-pressed={on} title={on ? "Marked as understood" : "Tap when you've got it"}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 + i * 0.07 }}>
                {m && playful ? <span className="pemo" style={{ ["--pc" as any]: PTINTS[i % PTINTS.length] }}>{m[1]}</span> : <span className="pnum">{i + 1}</span>}
                <span className="ptext">{m ? p.slice(m[0].length) : p}</span>
                <span className="pgot" aria-hidden="true">{on && <Check size={15} strokeWidth={3} />}</span>
              </motion.button>
            );
          })}
          <p className="points-hint faint">{got.size === s.points.length ? "All points covered." : `Tap each point once you've got it · ${got.size}/${s.points.length}`}</p>
        </div>
      </div>
      {s.highlight && (
        <div className="takeaway"><span className="faint">Remember</span><b>{s.highlight}</b></div>
      )}
      {s.check && <QuickCheckBox c={s.check} />}
    </div>
  );
}
