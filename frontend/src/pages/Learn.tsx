import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, BookOpenCheck, ChevronRight, FileText, Mic, Paperclip, X, Zap } from "lucide-react";
import { AI_TIMEOUT, api, WEEKDAYS, type Course, type LessonRecord } from "../api";
import { useApp } from "../app";
import { listen } from "../fx";
import { Building, Empty, Loading } from "../ui";
import { LessonPlayer } from "../lesson/LessonPlayer";

const SUGGEST: Record<string, string[]> = {
  Science: ["Why is the sky blue?", "How do vaccines work?"], Maths: ["What is a derivative?", "Why does π never end?"],
  Coding: ["How does recursion work?", "What is an API?"], "AI & data": ["How do neural networks learn?", "What is overfitting?"],
  History: ["Why did the Mughal Empire decline?", "What started World War I?"], Languages: ["How do Telugu verb tenses work?"],
  Business: ["What is compound interest?", "How does supply and demand set prices?"], Space: ["How do black holes form?", "What is the solar system?"],
  Biology: ["How does DNA copy itself?", "What is photosynthesis?"], "Exam prep": ["How to solve quadratic equations", "Newton's three laws"],
};
const DEMO_LESSONS = ["What is the solar system?", "Photosynthesis", "Binary search", "How do neural networks learn?"];

type NavState = { goal?: string; kind?: "quick" | "course"; lmode?: "standard" | "simpler" | "deeper"; auto?: boolean } | null;

export function Learn() {
  const { me, toast } = useApp();
  const nav = useNavigate();
  const loc = useLocation();
  const st = loc.state as NavState;
  const s = me!.settings;
  const teacher = me!.role === "teacher";
  const [kind, setKind] = useState<"quick" | "course">(st?.kind ?? "quick");
  const [goal, setGoal] = useState(st?.goal ?? "");
  const [level, setLevel] = useState(s.level || "Beginner");
  const [age, setAge] = useState(s.age_group);
  const [language, setLanguage] = useState(s.language);
  const [days, setDays] = useState(30);
  const [minutes, setMinutes] = useState(s.daily_minutes);
  const [studyDays, setStudyDays] = useState<number[]>(s.study_days);
  const [notes, setNotes] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [busy, setBusy] = useState<false | "quick" | "course">(false);
  const [building, setBuilding] = useState("");
  const [error, setError] = useState("");
  const [recent, setRecent] = useState<any[] | null>(null);
  const [myCourses, setMyCourses] = useState<Course[]>([]);
  const [rec, setRec] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  async function notesFor(g: string) {
    if (!file) return notes;
    const fd = new FormData(); fd.append("file", file); fd.append("goal", g);
    const res = await fetch("/api/notes/extract", { method: "POST", body: fd, credentials: "same-origin" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.detail ?? "Couldn't read that file.");
    toast(`Using ${data.used} relevant passage${data.used === 1 ? "" : "s"} from ${data.name}`);
    return [data.notes, notes].filter(Boolean).join("\n\n").slice(0, 4000);
  }
  const ran = useRef(false);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    api<{ lessons: any[] }>("/lessons").then((r) => setRecent(r.lessons)).catch(() => setRecent([]));
    if (!teacher) api<{ courses: Course[] }>("/courses").then((r) => setMyCourses(r.courses)).catch(() => {});
    if (!st?.goal) { try { const g = localStorage.getItem("evolved-goal"); if (g) { setGoal(g); localStorage.removeItem("evolved-goal"); } } catch {} }
  }, []);
  useEffect(() => {
    if (st?.auto && st.goal && !ran.current) { ran.current = true; makeLesson(st.goal, st.lmode ?? "standard"); }
  }, [st]);

  async function makeLesson(g: string, lmode: "standard" | "simpler" | "deeper" = "standard") {
    setBusy("quick"); setError(""); setBuilding(g);
    abort.current = new AbortController();
    try {
      const r = await api<LessonRecord>("/lessons", "POST", { goal: g, mode: lmode, level, age_group: age, language, notes: await notesFor(g) }, { timeout: AI_TIMEOUT, signal: abort.current.signal });
      nav(`/app/lesson/${r.id}`, { replace: !!st?.auto });
    } catch (e) { if ((e as Error).message !== "Cancelled.") setError((e as Error).message); setBusy(false); }
  }
  async function makeCourse() {
    setBusy("course"); setError(""); setBuilding(goal);
    abort.current = new AbortController();
    try {
      const c = await api<Course>("/courses", "POST", { goal, level, age_group: age, language, days, daily_minutes: minutes, study_days: studyDays, notes: await notesFor(goal) }, { timeout: AI_TIMEOUT, signal: abort.current.signal });
      toast(`Course ready: ${c.chapters.length} chapters scheduled`);
      nav(`/app/courses/${c.id}`);
    } catch (e) { setError((e as Error).message); setBusy(false); }
  }
  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (goal.trim().length < 2) return;
    kind === "quick" ? makeLesson(goal.trim()) : makeCourse();
  }

  if (busy) return <Building title={busy === "quick" ? "Writing your lesson" : "Planning your course"} topic={building} onCancel={() => abort.current?.abort()} />;

  const ideas = me!.ai.mode === "demo"
    ? (kind === "quick" ? DEMO_LESSONS : ["Python programming"])
    : kind === "quick"
      ? (s.interests.length ? s.interests.flatMap((i) => SUGGEST[i] ?? []).slice(0, 5) : ["How do black holes form?", "What is compound interest?", "How does recursion work?", "Why is the sky blue?"])
      : ["Python programming", "Machine learning foundations", "Indian history for UPSC", "Web development basics"];

  return (
    <div className="stack lg">
      <div className="learn-hero">
        <h1>{kind === "quick" ? <>What do you want to <span className="serif">understand?</span></> : <>What do you want to <span className="serif">master?</span></>}</h1>
        {!teacher && (
          <div className="mode-switch" role="group" aria-label="Lesson type">
            <button aria-pressed={kind === "quick"} onClick={() => setKind("quick")}><Zap size={17} />Quick lesson</button>
            <button aria-pressed={kind === "course"} onClick={() => setKind("course")}><BookOpenCheck size={17} />Full course</button>
          </div>
        )}
        <form className="prompt" onSubmit={submit}>
          <textarea value={goal} onChange={(e) => setGoal(e.target.value)} rows={2} maxLength={200} aria-label="Topic"
            placeholder={kind === "quick" ? "Ask a question or name a topic, e.g. How do vaccines work?" : "Name a subject or skill, e.g. Python programming"}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }} />
          {showNotes && <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} maxLength={4000} placeholder="Paste your class notes or a passage. The lesson will use it as reference." aria-label="Your notes" style={{ fontSize: "0.95rem", borderTop: "1.5px dashed var(--line)" }} />}
          {file && <div className="row" style={{ padding: "0 0.6rem" }}><span className="tag"><FileText size={13} />{file.name}</span><span className="faint">The lesson will use the most relevant parts of this file.</span><button type="button" className="link" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = ""; }} aria-label="Remove file"><X size={15} /></button></div>}
          <div className="prompt-bar">
            <div className="row">
              <select className="opt-select" value={age} onChange={(e) => setAge(e.target.value as any)} aria-label="Learner age">
                <option value="child">For a child</option><option value="teen">For a teen</option><option value="adult">For an adult</option>
              </select>
              <select className="opt-select" value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Level">
                {["Beginner", "Some basics", "Intermediate", "Advanced"].map((l) => <option key={l}>{l}</option>)}
              </select>
              <select className="opt-select" value={language} onChange={(e) => setLanguage(e.target.value as any)} aria-label="Language">
                <option>English</option><option>Hindi</option><option>Telugu</option>
              </select>
              <button type="button" className="icon-btn" aria-pressed={showNotes} onClick={() => setShowNotes(!showNotes)} aria-label="Add your notes" title="Add your notes" style={{ width: 36, height: 36 }}><FileText size={16} /></button>
              <input ref={fileRef} type="file" accept=".pdf,.txt,.md" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              <button type="button" className="icon-btn" aria-pressed={!!file} onClick={() => fileRef.current?.click()} aria-label="Upload a PDF" title="Upload a PDF or notes file" style={{ width: 36, height: 36 }}><Paperclip size={16} /></button>
              <button type="button" className="icon-btn" aria-pressed={rec} aria-label="Speak your question" title="Speak your question" style={{ width: 36, height: 36 }}
                onClick={() => { const stop = listen((t) => setGoal(t), () => setRec(false)); if (stop) setRec(true); else toast("Voice input isn't supported in this browser.", true); }}><Mic size={16} /></button>
            </div>
            <button className="btn" disabled={goal.trim().length < 2}>{kind === "quick" ? "Teach me" : "Build my course"}<ArrowRight size={18} /></button>
          </div>
        </form>

        {kind === "course" && (
          <div className="course-opts">
            <div className="card stack">
              <b>Finish in</b>
              <div className="chips">{[7, 14, 30, 60].map((d) => <button key={d} className="chip" aria-pressed={days === d} onClick={() => setDays(d)}>{d} days</button>)}</div>
              <div className="row between"><span className="muted">Time per study day</span><span className="tag">{minutes} min</span></div>
              <input type="range" min={10} max={120} step={5} value={minutes} onChange={(e) => setMinutes(+e.target.value)} aria-label="Minutes per day" />
            </div>
            <div className="card stack">
              <b>Study days</b>
              <div className="days">{WEEKDAYS.map((d, i) => <button key={d} aria-label={d} aria-pressed={studyDays.includes(i)} onClick={() => setStudyDays(studyDays.includes(i) ? studyDays.filter((x) => x !== i) : [...studyDays, i].sort())}>{d.slice(0, 2)}</button>)}</div>
              <p className="faint">Chapters are spread across these days. If you miss one, the rest move forward automatically.</p>
            </div>
          </div>
        )}
        {error && <p className="alert" role="alert" style={{ maxWidth: 720 }}>{error}</p>}
        <div className="chips" style={{ justifyContent: "center", maxWidth: 760 }}>
          {ideas.map((t) => <button key={t} className="chip" onClick={() => setGoal(t)}>{t}</button>)}
        </div>
        {me!.ai.mode === "demo" && <p className="faint" style={{ maxWidth: 560 }}>Sample mode: the topics above and the Python course work without a key.</p>}
      </div>

      {myCourses.length > 0 && (
        <section className="stack">
          <h2>Your courses</h2>
          <div className="grid2">
            {myCourses.map((c) => (
              <button key={c.id} className="card hover lesson-tile" onClick={() => nav(`/app/courses/${c.id}`)}>
                <span className="em" aria-hidden="true">{c.emoji}</span>
                <span><b>{c.title}</b><br /><span className="faint">{c.chapters.filter((x) => x.completed).length} of {c.chapters.length} chapters</span></span>
                <ChevronRight size={18} />
              </button>
            ))}
          </div>
        </section>
      )}
      <section className="stack">
        <h2>Your recent lessons</h2>
        {recent === null ? <Loading /> : recent.length === 0 ? (
          <div className="panel"><Empty emoji="✨" title="No lessons yet">Ask your first question above. It takes about 20 seconds.</Empty></div>
        ) : (
          <div className="grid2">
            {recent.map((l) => (
              <button key={l.id} className="card hover lesson-tile" onClick={() => nav(`/app/lesson/${l.id}`)}>
                <span className="em" aria-hidden="true">{l.emoji}</span>
                <span><b>{l.title}</b><br /><span className="faint">{l.attempts ? `Best ${l.best}/${l.total}` : "Not finished"} · {new Date(l.created).toLocaleDateString()}</span></span>
                <ChevronRight size={18} />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function LessonPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const [rec, setRec] = useState<LessonRecord | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { setRec(null); api<LessonRecord>(`/lessons/${id}`).then(setRec).catch((e) => setError(e.message)); }, [id]);
  if (error) return <div className="panel"><Empty emoji="🧭" title="Lesson not found">{error}</Empty></div>;
  if (!rec) return <Loading text="Opening lesson…" />;
  return (
    <LessonPlayer key={rec.id} record={rec} actions={{
      exit: () => nav(rec.assignment ? "/app/classes" : "/app/learn"),
      newLesson: (goal, lmode = "standard") => nav("/app/learn", { state: { goal, lmode, auto: true } }),
      makeCourse: (goal) => nav("/app/learn", { state: { goal, kind: "course" } }),
    }} />
  );
}
