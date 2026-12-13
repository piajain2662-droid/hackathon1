import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { FileText, RefreshCw } from "lucide-react";
import { api } from "../api";
import { toc } from "./mdutil";

const Markdown = lazy(() => import("./Markdown").then((m) => ({ default: m.Markdown })));

export type NotesState = { status: "writing" | "done" | "failed" | "none"; text: string; error?: string };

/** Polls the server while the notes are being written, so the learner can start reading straight away. */
export function useNotes(lessonId: number, initial?: string, enabled = true) {
  const [state, setState] = useState<NotesState>(initial ? { status: "done", text: initial } : { status: "writing", text: "" });
  const [tick, setTick] = useState(0);
  const retryRef = useRef(false);
  useEffect(() => {
    if (!enabled || (state.status === "done" && !retryRef.current)) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const r = await api<NotesState>(`/lessons/${lessonId}/notes${retryRef.current ? "?retry=true" : ""}`);
        retryRef.current = false;
        if (!alive) return;
        setState(r);
        if (r.status === "writing") timer = setTimeout(poll, 1100);
      } catch (e) {
        if (alive) setState({ status: "failed", text: "", error: (e as Error).message });
      }
    };
    poll();
    return () => { alive = false; clearTimeout(timer); };
  }, [lessonId, tick, enabled]);
  const retry = () => { retryRef.current = true; setState({ status: "writing", text: "" }); setTick((t) => t + 1); };
  return { ...state, retry };
}

export function StudyNotes({ notes }: { notes: ReturnType<typeof useNotes> }) {
  const contents = useMemo(() => toc(notes.text), [notes.text]);
  const writing = notes.status === "writing";
  // While streaming, hold back the last unfinished line so half-written tables and formulas don't flicker.
  const shown = writing ? notes.text.slice(0, notes.text.lastIndexOf("\n") + 1) : notes.text;

  if (notes.status === "none") {
    return <div className="notes-empty"><FileText size={28} /><p className="muted">{notes.error || "Full notes aren't available for sample lessons."}</p></div>;
  }
  if (notes.status === "failed" && !notes.text) {
    return (
      <div className="notes-empty">
        <FileText size={28} />
        <p className="muted">{notes.error || "The notes couldn't be written."}</p>
        <button className="btn" onClick={notes.retry}><RefreshCw size={16} />Try again</button>
      </div>
    );
  }
  return (
    <div className="notes">
      {(writing || notes.status === "done") && (
        <div className="notes-meta">
          {writing && <span className="faint notes-status"><span className="dots sm"><i /><i /><i /></span>Writing your answer…</span>}
          {notes.status === "done" && <button className="link" onClick={notes.retry}><RefreshCw size={13} /> Rewrite</button>}
        </div>
      )}
      {contents.length > 2 && (
        <nav className="notes-toc" aria-label="Contents">
          {contents.map((c, i) => (
            <a key={c.id + i} href={`#${c.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(c.id)?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
              <span>{String(i + 1).padStart(2, "0")}</span>{c.title}
            </a>
          ))}
        </nav>
      )}
      {!shown && writing && (
        <div className="notes-skeleton" aria-label="Writing notes">
          <p className="muted">Working through the topic and checking every step of the worked example. Text appears here in a few seconds…</p>
          {[92, 78, 85, 60, 88, 70].map((w, i) => <i key={i} style={{ width: `${w}%` }} />)}
        </div>
      )}
      <Suspense fallback={<div className="notes-writing"><span className="dots"><i /><i /><i /></span> Loading…</div>}>
        <Markdown text={shown} streaming={writing} />
      </Suspense>
      {writing && shown && <div className="notes-writing"><span className="dots"><i /><i /><i /></span> Still writing…</div>}
    </div>
  );
}
