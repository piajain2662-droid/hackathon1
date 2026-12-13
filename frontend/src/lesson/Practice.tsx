import { Reorder } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Check, GripVertical, Lightbulb, RotateCcw, X } from "lucide-react";
import { api, type Check as C, type Question } from "../api";
import { sfx } from "../fx";
import { useApp } from "../app";

export function Flashcards({ cards }: { cards: { front: string; back: string }[] }) {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<number>>(new Set());
  const card = cards[i];
  const go = (n: number) => { setFlipped(false); setTimeout(() => setI((n + cards.length) % cards.length), 120); };
  const mark = (k: boolean) => {
    setKnown((s) => { const n = new Set(s); k ? n.add(i) : n.delete(i); return n; });
    go(i + 1);
  };
  return (
    <div className="flash-area">
      <div className="row" style={{ gap: 6 }} aria-label={`Card ${i + 1} of ${cards.length}`}>
        {cards.map((_, k) => <span key={k} style={{ width: 22, height: 6, borderRadius: 6, background: known.has(k) ? "var(--mint)" : k === i ? "var(--ink)" : "var(--line-2)" }} />)}
      </div>
      <button className={"flash" + (flipped ? " flipped" : "")} onClick={() => { setFlipped(!flipped); sfx.flip(); }} aria-label={flipped ? card.back : `${card.front}. Tap to reveal`}>
        <div className="flash-inner">
          <div className="flash-face front">{card.front}<small>Tap to flip</small></div>
          <div className="flash-face back">{card.back}<small>Tap to flip back</small></div>
        </div>
      </button>
      <div className="row">
        <button className="btn ghost sm" onClick={() => mark(false)}><RotateCcw size={16} />Still learning</button>
        <button className="btn mint sm" onClick={() => mark(true)}><Check size={16} />I knew it</button>
      </div>
      <p className="faint">{known.size} of {cards.length} cards known</p>
    </div>
  );
}

function shuffled<T>(arr: T[], seed: string) {
  const a = [...arr];
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  for (let i = a.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a.join("|") === arr.join("|") && a.length > 1) [a[0], a[1]] = [a[1], a[0]];
  return a;
}

export function QuestionCard({ lessonId, index, q, prior, onChecked }: { lessonId: number; index: number; q: Question; prior?: C; onChecked: (c: C) => void }) {
  const { toast } = useApp();
  const initialOrder = useMemo(() => shuffled(q.choices, q.prompt), [q]);
  const [pick, setPick] = useState<string>("");
  const [order, setOrder] = useState<string[]>(initialOrder);
  const [text, setText] = useState("");
  const [hint, setHint] = useState(false);
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(false);
  const result = prior;
  useEffect(() => { setPick(""); setText(""); setHint(false); setOrder(initialOrder); }, [index, initialOrder]);
  useEffect(() => {
    if (result) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (q.kind === "mcq") { const k = "1234".indexOf(e.key); if (k >= 0 && q.choices[k]) setPick(q.choices[k]); }
      if (q.kind === "true_false") { if (e.key.toLowerCase() === "t") setPick("True"); if (e.key.toLowerCase() === "f") setPick("False"); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [q, result]);

  const response = q.kind === "order" ? order : q.kind === "fill_blank" ? text : pick;
  const ready = q.kind === "order" ? true : q.kind === "fill_blank" ? text.trim().length > 0 : !!pick;

  async function check() {
    setBusy(true);
    try {
      const r = await api<C>(`/lessons/${lessonId}/check`, "POST", { index, response, hinted: hint });
      if (r.correct) sfx.right(); else { sfx.wrong(); setShake(true); setTimeout(() => setShake(false), 450); }
      onChecked(r);
    } catch (e) { toast((e as Error).message, true); }
    setBusy(false);
  }

  const shown = result ? (Array.isArray(result.response) ? result.response : result.response) : response;
  const cls = (choice: string) => {
    if (!result) return "";
    if (choice === result.correct_answer) return " right";
    if (choice === shown) return " wrong";
    return "";
  };
  const move = (k: number, d: number) => setOrder((o) => { const n = [...o]; const t = k + d; if (t < 0 || t >= n.length) return o; [n[k], n[t]] = [n[t], n[k]]; return n; });

  const parts = q.prompt.split("___");
  return (
    <div className={"stack" + (shake ? " shake" : "")}>
      {q.kind !== "fill_blank" && <h3 className="q-prompt">{q.prompt}</h3>}
      {q.kind === "mcq" && (
        <div className="options" role="radiogroup">
          {q.choices.map((c, k) => (
            <button key={c} className={"option" + cls(c)} aria-pressed={!result && pick === c} disabled={!!result} onClick={() => setPick(c)} role="radio" aria-checked={pick === c}>
              <span className="k">{k + 1}</span><span>{c}</span>
              {result && c === result.correct_answer ? <Check size={20} color="var(--mint)" /> : result && c === shown ? <X size={20} color="var(--coral)" /> : <span />}
            </button>
          ))}
        </div>
      )}
      {q.kind === "true_false" && (
        <div className="tf">
          {["True", "False"].map((c) => (
            <button key={c} className={"option" + cls(c)} aria-pressed={!result && pick === c} disabled={!!result} onClick={() => setPick(c)}>{c}</button>
          ))}
        </div>
      )}
      {q.kind === "fill_blank" && (
        <p className="blank-line q-prompt" style={{ fontSize: "1.35rem" }}>
          {parts[0]}
          <input className="blank-input" aria-label="Missing word" value={result ? String(result.response) : text} disabled={!!result} autoFocus
            onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && ready && !busy) check(); }}
            style={{ width: `${Math.max(8, (result ? String(result.response) : text).length + 2)}ch`, ...(result ? { background: result.correct ? "var(--mint-soft)" : "var(--coral-soft)", borderColor: result.correct ? "var(--mint)" : "var(--coral)" } : {}) }} />
          {parts.slice(1).join("___")}
        </p>
      )}
      {q.kind === "order" && (
        <>
          <p className="faint">Drag the cards, or use the arrows, to put them in the right order.</p>
          <Reorder.Group axis="y" values={order} onReorder={result ? () => {} : setOrder} className="order-list">
            {(result ? (result.response as string[]) : order).map((item, k) => {
              const correctHere = result && (result.correct_answer as string[])[k] === item;
              return (
                <Reorder.Item key={item} value={item} className="order-item" dragListener={!result}
                  style={result ? { borderColor: correctHere ? "var(--mint)" : "var(--coral)", background: correctHere ? "var(--mint-soft)" : "var(--coral-soft)" } : undefined}>
                  <GripVertical size={18} className="grip" />
                  <span>{item}</span>
                  {!result && <span className="mv">
                    <button aria-label={`Move ${item} up`} onClick={() => move(k, -1)}><ArrowUp size={15} /></button>
                    <button aria-label={`Move ${item} down`} onClick={() => move(k, 1)}><ArrowDown size={15} /></button>
                  </span>}
                </Reorder.Item>
              );
            })}
          </Reorder.Group>
        </>
      )}
      {hint && q.hint && !result && <div className="hint"><b>Hint:</b> {q.hint}</div>}
      {result ? (
        <div className={"feedback " + (result.correct ? "ok" : "no")} role="status">
          <h4>{result.correct ? <><Check size={20} />Correct!</> : <><X size={20} />Not quite</>}</h4>
          {!result.correct && <p><b>Answer:</b> {Array.isArray(result.correct_answer) ? result.correct_answer.join(" → ") : result.correct_answer}</p>}
          <p>{result.explanation}</p>
        </div>
      ) : (
        <div className="row between">
          {q.hint ? <button className="link" onClick={() => setHint(true)} disabled={hint}><Lightbulb size={16} />{hint ? "Hint shown (−3 XP)" : "Show a hint"}</button> : <span />}
          <button className="btn" onClick={check} disabled={!ready || busy}>{busy ? "Checking…" : "Check answer"}</button>
        </div>
      )}
    </div>
  );
}
