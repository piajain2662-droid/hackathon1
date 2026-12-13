import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, BookOpen, BookOpenCheck, FileText, SkipForward, Brain, CalendarClock, Layers, Lightbulb, MessageCircle, Mic, Network,
  Quote, RotateCcw, Send, Trophy, Volume2, VolumeX, Wand2, X, Zap,
} from "lucide-react";
import { api, type Check, type FinishResult, type LessonRecord } from "../api";
import { useApp } from "../app";
import { celebrate, isSoundOn, listen, setSound, sfx, speak, stopSpeaking } from "../fx";
import { Ring } from "../ui";
import { Diagram } from "./Diagram";
import { MindMap } from "./MindMap";
import { Flashcards, QuestionCard } from "./Practice";
import { SectionCard } from "./SectionCard";
import { StudyNotes, useNotes } from "./StudyNotes";

type Step =
  | { key: "intro" } | { key: "notes" } | { key: "section"; i: number } | { key: "analogy" } | { key: "diagram" } | { key: "example" }
  | { key: "mindmap" } | { key: "cards" } | { key: "quiz"; i: number } | { key: "results" };

export type PlayerActions = {
  exit: () => void;
  newLesson?: (goal: string, mode?: "standard" | "simpler" | "deeper") => void;
  makeCourse?: (goal: string) => void;
  nextChapter?: () => void;
};

const LABEL: Record<string, { text: string; icon: any }> = {
  intro: { text: "Start", icon: BookOpen }, notes: { text: "Full explanation · exam notes", icon: BookOpenCheck }, section: { text: "Learn", icon: BookOpen }, analogy: { text: "Think of it like this", icon: Quote },
  diagram: { text: "See how it connects", icon: Network }, example: { text: "Worked example", icon: Layers },
  mindmap: { text: "Mind map", icon: Brain }, cards: { text: "Key terms", icon: Zap }, quiz: { text: "Quick check", icon: Lightbulb },
  results: { text: "Results", icon: Trophy },
};

export function LessonPlayer({ record, actions }: { record: LessonRecord; actions: PlayerActions }) {
  const { setStats, toast, me } = useApp();
  const playful = me?.settings.age_group === "child";
  const L = record.lesson;
  const [examView, setExamView] = useState(false);
  const notes = useNotes(record.id, L.notes, examView);
  const hasNotes = record.source === "ai" || !!L.notes;
  const [skippedQ, setSkippedQ] = useState<Set<number>>(new Set());
  const steps = useMemo<Step[]>(() => [
    { key: "intro" }, ...L.sections.map((_, i) => ({ key: "section" as const, i })), { key: "analogy" }, { key: "diagram" },
    { key: "example" }, { key: "mindmap" }, { key: "cards" }, ...L.quiz.map((_, i) => ({ key: "quiz" as const, i })), { key: "results" },
  ], [L]);
  const [at, setAt] = useState(0);
  const [checks, setChecks] = useState<Record<string, Check>>(record.checks ?? {});
  const [result, setResult] = useState<FinishResult | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [exStep, setExStep] = useState(1);
  const [chat, setChat] = useState(false);
  const [sound, setSnd] = useState(isSoundOn());
  const started = useRef(Date.now());
  const step = steps[at];
  const firstQuiz = steps.findIndex((s) => s.key === "quiz");
  const quizDone = L.quiz.every((_, i) => checks[i]);

  useEffect(() => { stopSpeaking(); if (step.key === "example") setExStep(1); window.scrollTo({ top: 0, behavior: "smooth" }); }, [at]);
  useEffect(() => () => stopSpeaking(), []);

  const canNext = step.key === "quiz" ? !!checks[step.i] || skippedQ.has(step.i) : step.key !== "results";
  function skipQuestion() {
    if (step.key !== "quiz") return;
    const i = step.i;
    setSkippedQ((s) => new Set(s).add(i));
    setTimeout(() => nextRef.current?.(), 0);
  }
  async function skipQuiz() {
    setFinishing(true);
    try {
      const r = await api<FinishResult>(`/lessons/${record.id}/finish`, "POST", { skipped: true });
      setResult(r); setStats(r.stats); setAt(steps.length - 1);
    } catch (e) { toast((e as Error).message, true); }
    setFinishing(false);
  }
  async function next(force = false) {
    if (!canNext && !force) return;
    if (step.key === "example" && exStep < L.example.steps.length) { setExStep(exStep + 1); return; }
    if (steps[at + 1]?.key === "results" && !result) {
      setFinishing(true);
      try {
        const r = await api<FinishResult>(`/lessons/${record.id}/finish`, "POST", { seconds: Math.round((Date.now() - started.current) / 1000) });
        setResult(r); setStats(r.stats);
        if (r.score / r.total >= 0.8) { if (playful) celebrate(r.score === r.total); sfx.win(); }
      } catch (e) { toast((e as Error).message, true); setFinishing(false); return; }
      setFinishing(false);
    }
    setAt((a) => Math.min(steps.length - 1, a + 1));
  }
  const back = () => setAt((a) => Math.max(0, a - 1));
  const nextRef = useRef<((force?: boolean) => void) | null>(null);
  nextRef.current = () => next(true);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || chat) return;
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function retry() {
    setChecks({}); setResult(null); setAt(firstQuiz); started.current = Date.now();
  }

  function readAloud() {
    const text =
      step.key === "intro" ? `${L.title}. ${L.hook}` :
      step.key === "notes" ? notes.text.replace(/```[\s\S]*?```/g, " ").replace(/[#*|$`>_-]+/g, " ").slice(0, 6000) :
      step.key === "section" ? `${L.sections[step.i].heading}. ${L.sections[step.i].points.join(" ")}` :
      step.key === "analogy" ? L.analogy :
      step.key === "diagram" ? `${L.diagram.title}. ` + L.diagram.nodes.map((n) => `${n.label}: ${n.detail}`).join(". ") :
      step.key === "example" ? `${L.example.title}. ` + L.example.steps.join(". ") :
      step.key === "mindmap" ? `${L.mindmap.center}. ` + L.mindmap.branches.map((b) => `${b.label}: ${b.children.join(", ")}`).join(". ") :
      step.key === "quiz" ? L.quiz[step.i].prompt.replace(/___/g, "blank") + ". " + L.quiz[step.i].choices.join(", ") : "";
    if (text && !speak(text, me?.settings.language)) toast("Read-aloud isn't supported in this browser.", true);
  }

  const kicker = LABEL[step.key];
  const KIcon = kicker.icon;
  const pct = result ? result.score / result.total : 0;

  return (
    <div className="player">
      <div className="player-top">
        <button className="icon-btn" onClick={() => { stopSpeaking(); actions.exit(); }} aria-label="Close lesson"><X size={20} /></button>
        <div className="steps-bar" aria-label={`Step ${at + 1} of ${steps.length}`}>
          {steps.map((s, i) => (
            <button key={i} className={i < at ? "done" : i === at ? "cur" : ""} aria-label={`Go to step ${i + 1}`}
              onClick={() => { if (i <= at || (s.key !== "results" && (s.key !== "quiz" || i <= firstQuiz || checks[(steps[i - 1] as any).i]))) setAt(i); }} />
          ))}
        </div>
        <div className="tools">
          <button className="icon-btn" onClick={readAloud} aria-label="Read this step aloud" title="Read aloud"><Volume2 size={18} /></button>
          <button className="icon-btn" aria-pressed={!sound} onClick={() => { setSound(!sound); setSnd(!sound); }} aria-label={sound ? "Mute sound effects" : "Turn on sound effects"} title="Sound effects">
            {sound ? <Zap size={18} /> : <VolumeX size={18} />}
          </button>
          {hasNotes && <button className={"icon-btn" + (examView ? " on" : "")} onClick={() => setExamView(!examView)} aria-label="Exam-ready answer" title="Exam-ready answer"><FileText size={18} /></button>}
          <button className="icon-btn" onClick={() => setChat(true)} aria-label="Ask the tutor" title="Ask the tutor"><MessageCircle size={18} /></button>
        </div>
      </div>

      {examView ? (
        <>
          <section className="stage stage-notes">
            <span className="stage-kicker"><BookOpenCheck size={17} />Exam-ready answer</span>
            <h1 className="notes-title">{L.title}</h1>
            <StudyNotes notes={notes} />
          </section>
          <div className="player-foot">
            <button className="btn ghost" onClick={() => setExamView(false)}><ArrowLeft size={18} />Back</button>
            <button className="btn big" onClick={() => { setExamView(false); if (at === 0) setAt(1); }}>{at === 0 ? "Start interactive lesson" : "Back to the lesson"}<ArrowRight size={18} /></button>
          </div>
        </>
      ) : (<>
      <AnimatePresence mode="wait">
        <motion.section key={at} className="stage" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }}>
          {step.key !== "results" && <span className="stage-kicker"><KIcon size={17} />{kicker.text}{step.key === "quiz" && ` · ${step.i + 1} of ${L.quiz.length}`}</span>}
          {record.source === "demo" && step.key === "intro" && <span className="tag yellow source-tag">Sample lesson</span>}

          {step.key === "intro" && (
            <>
              {playful && <div className="intro-emoji" aria-hidden="true">{L.emoji}</div>}
              <h1>{L.title}</h1>
              <p className="lead">{L.hook}</p>
              <div className="choice">
                {hasNotes && (
                  <button className="choice-card" onClick={() => setExamView(true)}>
                    <span className="choice-ico"><FileText size={22} /></span>
                    <b>Exam-ready answer</b>
                    <span>A full written answer with a worked example, diagrams, code and likely exam questions.</span>
                  </button>
                )}
                <button className="choice-card" onClick={() => setAt(1)}>
                  <span className="choice-ico"><Layers size={22} /></span>
                  <b>Interactive lesson</b>
                  <span>Short steps with examples, then a quick quiz.</span>
                </button>
              </div>
              {L.fun_fact && <div className="fun-fact"><Lightbulb size={20} style={{ flex: "none", marginTop: 2 }} /><p><b>{playful ? "Fun fact:" : "Note:"}</b> {L.fun_fact}</p></div>}
            </>
          )}
          {step.key === "section" && <SectionCard s={L.sections[step.i]} playful={playful} />}
          {step.key === "analogy" && (
            <>
              <h2>In everyday terms</h2>
              <p className="analogy">{L.analogy}</p>
            </>
          )}
          {step.key === "diagram" && (
            <>
              <h2>{L.diagram.title}</h2>
              <Diagram d={L.diagram} />
            </>
          )}
          {step.key === "example" && (
            <>
              <h2>{L.example.title}</h2>
              <div className="ex-steps">
                {L.example.steps.slice(0, exStep).map((s, i) => (
                  <motion.div key={i} className="ex-step" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                    <span className="n">{i + 1}</span><span>{renderCode(s)}</span>
                  </motion.div>
                ))}
              </div>
              {exStep < L.example.steps.length && <p className="faint">Press Next step to reveal the next line.</p>}
            </>
          )}
          {step.key === "mindmap" && (<><h2>The big picture</h2><MindMap m={L.mindmap} /></>)}
          {step.key === "cards" && (<><h2>Key terms</h2><Flashcards cards={L.flashcards} /></>)}
          {step.key === "quiz" && (
            <QuestionCard lessonId={record.id} index={step.i} q={L.quiz[step.i]} prior={checks[step.i]}
              onChecked={(c) => setChecks((x) => ({ ...x, [step.i]: c }))} />
          )}
          {step.key === "results" && result?.skipped && (
            <div className="results">
              {playful && <div className="intro-emoji" aria-hidden="true">{L.emoji}</div>}
              <h2>Lesson complete</h2>
              <motion.div className="xp-burst" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>+{result.xp} XP</motion.div>
              <p className="muted">Key terms were added to your review deck. Take the quiz whenever you're ready.</p>
              <div className="row" style={{ justifyContent: "center" }}>
                <button className="btn" onClick={retry}>Take the quiz</button>
                <button className="btn ghost" onClick={actions.exit}>{record.course !== null ? "Back to course" : "Done"}</button>
              </div>
            </div>
          )}
          {step.key === "results" && result && !result.skipped && (
            <div className="results">
              <Ring value={result.score} max={result.total} size={150} stroke={14} color={pct >= 0.8 ? "var(--mint)" : pct >= 0.5 ? "var(--amber)" : "var(--coral)"}>
                <div style={{ font: "800 2.4rem var(--display)" }}>{result.score}/{result.total}</div>
                <div className="faint">correct</div>
              </Ring>
              <h2>{pct === 1 ? "Full marks" : pct >= 0.8 ? "Well done" : pct >= 0.5 ? "Good progress" : "Worth another look"}</h2>
              <motion.div className="xp-burst" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", delay: 0.2 }}>+{result.xp} XP</motion.div>
              <div className={"rec " + result.recommendation.kind}>
                <b>{result.recommendation.kind === "advance" ? "Ready for more" : result.recommendation.kind === "practice" ? "Almost there" : "Let's try another angle"}</b>
                <p>{result.recommendation.message}</p>
                <div className="row">
                  {result.recommendation.kind === "simplify" && actions.newLesson && <button className="btn" onClick={() => actions.newLesson!(record.goal, "simpler")}><Wand2 size={17} />Explain it simpler</button>}
                  {result.recommendation.kind !== "advance" && <button className="btn ghost" onClick={retry}><RotateCcw size={17} />Retry the quiz</button>}
                  {result.recommendation.kind === "advance" && actions.newLesson && record.course === null && <button className="btn" onClick={() => actions.newLesson!(record.goal, "deeper")}><ArrowRight size={17} />Go deeper</button>}
                  {actions.nextChapter && pct >= 0.6 && <button className="btn" onClick={actions.nextChapter}>Next chapter<ArrowRight size={17} /></button>}
                </div>
                {result.recommendation.next_topics.length > 0 && actions.newLesson && record.course === null && (
                  <div className="chips">{result.recommendation.next_topics.map((t) => <button key={t} className="chip" onClick={() => actions.newLesson!(t)}>{t}</button>)}</div>
                )}
              </div>
              {result.plan && <div className="plan-change"><CalendarClock size={22} />{result.plan.message}</div>}
              <div className="row" style={{ justifyContent: "center" }}>
                {actions.makeCourse && record.course === null && me?.role === "student" && <button className="btn soft" onClick={() => actions.makeCourse!(record.goal)}>Turn this into a full course</button>}
                <button className="btn ghost" onClick={actions.exit}>{record.course !== null ? "Back to course" : "Done"}</button>
              </div>
            </div>
          )}
        </motion.section>
      </AnimatePresence>

      {step.key !== "results" && step.key !== "intro" && (
        <div className="player-foot">
          <div className="row">
            <button className="btn ghost" onClick={back} disabled={at === 0}><ArrowLeft size={18} />Back</button>
            {step.key === "quiz" && !checks[step.i] && <button className="link" onClick={skipQuestion} disabled={finishing}><SkipForward size={15} />Skip question</button>}
            {step.key === "quiz" && !L.quiz.some((_, i) => checks[i]) && <button className="link" onClick={skipQuiz} disabled={finishing}>Skip quiz</button>}
          </div>
          <button className="btn big" onClick={() => next()} disabled={!canNext || finishing}>
            {finishing ? "Scoring…" : step.key === "example" && exStep < L.example.steps.length ? "Next step" :
              steps[at + 1]?.key === "results" ? (quizDone ? "See results" : "Next") : "Continue"}
            <ArrowRight size={18} />
          </button>
        </div>
      )}
      </>)}
      {chat && <TutorDrawer lessonId={record.id} title={L.title} lang={me?.settings.language ?? "English"} onClose={() => { stopSpeaking(); setChat(false); }} />}
    </div>
  );
}

function renderCode(s: string) {
  const looksCode = /[=()[\]{}:]|^\s*(def|for|if|print|return|while|elif|else)\b/.test(s) && !/[.!?]$/.test(s.trim());
  return looksCode ? <code>{s}</code> : s;
}

function TutorDrawer({ lessonId, title, lang, onClose }: { lessonId: number; title: string; lang: string; onClose: () => void }) {
  const [talk, setTalk] = useState(false);
  const [phase, setPhase] = useState<"idle" | "listening" | "thinking" | "speaking">("idle");
  const talkRef = useRef(false);
  const stopRef = useRef<null | (() => void)>(null);
  function hear() {
    if (!talkRef.current) return;
    setPhase("listening");
    let got = "";
    const stop = listen((t) => { got = t; }, async () => {
      if (!talkRef.current) return;
      if (!got.trim()) { hear(); return; }
      setPhase("thinking");
      setMsgs((m) => [...m, { me: true, text: got }]);
      try {
        const r = await api<{ answer: string; follow_up: string }>(`/lessons/${lessonId}/ask`, "POST", { question: got }, { timeout: 60000 });
        setMsgs((m) => [...m, { me: false, text: r.answer, fu: r.follow_up }]);
        setPhase("speaking");
        speak(`${r.answer} ${r.follow_up}`, lang, () => hear());
      } catch (e) { setMsgs((m) => [...m, { me: false, text: (e as Error).message }]); hear(); }
    }, lang);
    if (!stop) { setTalk(false); talkRef.current = false; setPhase("idle"); setMsgs((m) => [...m, { me: false, text: "Voice conversation needs Chrome or Edge with microphone access." }]); }
    stopRef.current = stop;
  }
  function toggleTalk() {
    const on = !talk; setTalk(on); talkRef.current = on;
    if (on) { speak("Hi! Ask me anything about " + title, lang, () => hear()); setPhase("speaking"); }
    else { stopRef.current?.(); stopSpeaking(); setPhase("idle"); }
  }
  useEffect(() => () => { talkRef.current = false; stopRef.current?.(); }, []);
  const [msgs, setMsgs] = useState<{ me: boolean; text: string; fu?: string }[]>([
    { me: false, text: `Ask me anything about “${title}”. I'll explain it another way, give an example, or help you think through a question.` },
  ]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [rec, setRec] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);
  async function send(text: string) {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { me: true, text }]); setQ(""); setBusy(true);
    try {
      const r = await api<{ answer: string; follow_up: string }>(`/lessons/${lessonId}/ask`, "POST", { question: text }, { timeout: 60000 });
      setMsgs((m) => [...m, { me: false, text: r.answer, fu: r.follow_up }]);
    } catch (e) { setMsgs((m) => [...m, { me: false, text: (e as Error).message }]); }
    setBusy(false);
  }
  return (
    <>
      <div className="drawer-back" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-label="Ask the tutor">
        <header>
          <h3>Ask the tutor</h3>
          <div className="row" style={{ gap: 6 }}>
            <button className={"btn sm " + (talk ? "coral" : "mint")} onClick={toggleTalk}><Mic size={15} />{talk ? "End voice chat" : "Talk by voice"}</button>
            <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
          </div>
        </header>
        <div className="chat">
          {msgs.map((m, i) => <div key={i} className={"bubble " + (m.me ? "me" : "ai")}>{m.text}{m.fu && <div className="fu">{m.fu}</div>}</div>)}
          {busy && <div className="bubble ai"><span className="dots"><i /><i /><i /></span></div>}
          {talk && <div className="tag" style={{ justifySelf: "center" }}>{phase === "listening" ? "🎙️ Listening… speak now" : phase === "thinking" ? "💭 Thinking…" : "🔊 Speaking…"}</div>}
          {msgs.length === 1 && (
            <div className="chips">
              {["Explain it like I'm 10", "Give me another example", "Why does this matter?"].map((s) => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}
            </div>
          )}
          <div ref={end} />
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(q); }}>
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type your question" aria-label="Your question" />
          <button type="button" className="icon-btn" aria-pressed={rec} aria-label="Ask by voice"
            onClick={() => { const stop = listen((t) => setQ(t), () => setRec(false), lang); if (stop) setRec(true); }}><Mic size={18} /></button>
          <button className="btn" disabled={busy || !q.trim()} aria-label="Send"><Send size={17} /></button>
        </form>
      </aside>
    </>
  );
}
