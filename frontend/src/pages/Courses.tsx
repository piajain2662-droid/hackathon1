import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AlertTriangle, ArrowRight, CalendarClock, Check, ChevronLeft, Clock, Pencil, Plus, Target, Trash2 } from "lucide-react";
import { AI_TIMEOUT, api, nice, WEEKDAYS, type Course, type LessonRecord, type PlanEvent } from "../api";
import { useApp } from "../app";
import { Bar, Building, Empty, Loading, Ring } from "../ui";
import { LessonPlayer } from "../lesson/LessonPlayer";

export function Courses() {
  const nav = useNavigate();
  const { toast } = useApp();
  const [list, setList] = useState<Course[] | null>(null);
  useEffect(() => { api<{ courses: Course[] }>("/courses").then((r) => setList(r.courses)).catch(() => setList([])); }, []);
  return (
    <div>
      <div className="page-head">
        <h1>Your courses</h1>
        <button className="btn" onClick={() => nav("/app/learn", { state: { kind: "course" } })}><Plus size={18} />New course</button>
      </div>
      {list === null ? <Loading /> : list.length === 0 ? (
        <div className="panel"><Empty emoji="🗺️" title="No courses yet">
          <p>Pick a subject, choose 7 to 60 days, and EvolvEd builds the chapters and your timetable.</p>
          <button className="btn" onClick={() => nav("/app/learn", { state: { kind: "course", goal: "Python programming" } })}>Try a Python course</button>
        </Empty></div>
      ) : (
        <div className="grid2">
          {list.map((c) => {
            const done = c.chapters.filter((x) => x.completed).length;
            return (
              <Link key={c.id} to={`/app/courses/${c.id}`} className="card hover course-card" style={{ textDecoration: "none", color: "inherit" }}>
                <div className="row between"><span className="em" aria-hidden="true">{c.emoji}</span>
                  <button className="icon-btn" aria-label="Delete course" onClick={async (e) => { e.preventDefault(); if (!confirm(`Delete “${c.title}”?`)) return; await api(`/courses/${c.id}`, "DELETE"); setList(list.filter((x) => x.id !== c.id)); toast("Course deleted"); }}><Trash2 size={15} /></button>
                </div>
                <h3>{c.title}</h3>
                <Bar value={done} max={c.chapters.length} mint />
                <span className="faint">{done}/{c.chapters.length} chapters{c.plan.over ? " · behind" : ""}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function EventRow({ e }: { e: PlanEvent }) {
  return (
    <div className={"event" + (e.over ? " over" : "")}>
      <span className="eico">{e.over ? <AlertTriangle size={16} /> : <CalendarClock size={16} />}</span>
      <div>
        <div>{e.message || "Your plan was updated."}</div>
        <div className="faint">
          {e.moved} session{e.moved === 1 ? "" : "s"} moved
          {e.finish_before && e.finish_after && e.finish_before !== e.finish_after && <> · finish {nice(e.finish_before, { day: "numeric", month: "short" })} → {nice(e.finish_after, { day: "numeric", month: "short" })}</>}
        </div>
      </div>
    </div>
  );
}

export function CoursePage() {
  const { id } = useParams();
  const nav = useNavigate();
  const { toast } = useApp();
  const [c, setC] = useState<Course | null>(null);
  const [edit, setEdit] = useState(false);
  const [error, setError] = useState("");
  const load = () => api<Course>(`/courses/${id}`).then(setC).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [id]);
  if (error) return <div className="panel"><Empty emoji="🧭" title="Course not found">{error}</Empty></div>;
  if (!c) return <Loading />;
  const done = c.chapters.filter((x) => x.completed).length;
  const nextIdx = c.chapters.findIndex((x) => !x.completed);
  async function remove() {
    if (!confirm(`Delete “${c!.title}” and its scheduled sessions?`)) return;
    await api(`/courses/${c!.id}`, "DELETE"); toast("Course deleted"); nav("/app/courses");
  }
  return (
    <div className="stack lg">
      <Link to="/app/courses" className="link"><ChevronLeft size={18} />All courses</Link>
      <div className="panel course-head">
        <div className="stack">
          <div className="row"><span style={{ fontSize: "2.4rem" }} aria-hidden="true">{c.emoji}</span>{c.source === "demo" && <span className="tag yellow">Sample course</span>}<span className="tag grey">{c.level}</span></div>
          <h1>{c.title}</h1>
          <p className="muted" style={{ maxWidth: "62ch" }}>{c.summary}</p>
          {nextIdx >= 0 ? <div><button className="btn big" onClick={() => nav(`/app/courses/${c.id}/chapter/${nextIdx}`)}>{done ? "Continue" : "Start"}: {c.chapters[nextIdx].title}<ArrowRight size={18} /></button></div>
            : <div className="note"><b>Course complete!</b> Revisit any chapter to refresh it.</div>}
        </div>
        <Ring value={done} max={c.chapters.length} size={140} stroke={13} color="var(--mint)">
          <div style={{ font: "800 2rem var(--display)" }}>{Math.round((100 * done) / c.chapters.length)}%</div><div className="faint">{done}/{c.chapters.length} chapters</div>
        </Ring>
      </div>

      <div className="course-layout">
        <div>
          {c.modules.map((m, mi) => (
            <section key={mi} className="module">
              <div className="module-title"><span className="mnum">{mi + 1}</span><h3>{m}</h3></div>
              <div className="path">
                {c.chapters.map((ch, i) => ch.module !== mi ? null : (
                  <button key={i} className={"ch" + (ch.completed ? " done" : i === nextIdx ? " next" : "")} onClick={() => nav(`/app/courses/${c.id}/chapter/${i}`)}>
                    <span className="node">{ch.completed ? <Check size={24} /> : i + 1}</span>
                    <span>
                      <b>{ch.title}</b>
                      <div className="ch-meta">
                        {ch.completed ? <span className="tag mint">Done · {ch.best}%</span> : ch.scheduled ? <span className="tag grey">{nice(ch.scheduled, { day: "numeric", month: "short" })}</span> : null}
                        {!ch.completed && ch.attempts > 0 && <span className="tag coral" onClick={(e) => { e.stopPropagation(); nav(`/app/courses/${c.id}/chapter/${i}?relearn=1`); }}>Re-learn simply</span>}
                      </div>
                    </span>
                    <ArrowRight size={18} color="var(--ink-3)" />
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
        <aside className="plan-box">
          <div className="panel stack">
            <div className="row between"><h3>Your timetable</h3><button className="link" onClick={() => setEdit(!edit)}><Pencil size={15} />{edit ? "Close" : "Edit"}</button></div>
            {edit ? <ScheduleForm c={c} onSaved={(n) => { setC(n); setEdit(false); toast("Plan rebuilt around your new schedule"); }} /> : (
              <>
                <div className="row between"><span className="muted"><Target size={15} style={{ verticalAlign: -2 }} /> Target finish</span><b>{nice(c.plan.target_end)}</b></div>
                <div className="row between"><span className="muted"><CalendarClock size={15} style={{ verticalAlign: -2 }} /> Projected finish</span><b style={{ color: c.plan.over ? "var(--coral)" : "var(--mint)" }}>{nice(c.plan.projected_end)}</b></div>
                <div className="row between"><span className="muted">Daily time</span><b>{c.plan.daily_minutes} min</b></div>
                <div className="row between"><span className="muted">Study days</span><b>{c.plan.study_days.map((d) => WEEKDAYS[d].slice(0, 2)).join(" ")}</b></div>
                {c.plan.over && <p className="alert" style={{ fontWeight: 400 }}>At this pace you'll finish after your target. Add a study day, increase daily time, or move the finish date.</p>}
                <Link to="/app/plan" className="btn ghost sm">Open planner</Link>
              </>
            )}
          </div>
          <div className="panel stack">
            <h3>Plan changes</h3>
            {c.events.length === 0 ? <p className="faint">No changes yet. If you miss a session or need a review, you'll see what moved here.</p> : c.events.slice(0, 5).map((e, i) => <EventRow key={i} e={e} />)}
          </div>
          <button className="btn ghost sm" onClick={remove}><Trash2 size={15} />Delete course</button>
        </aside>
      </div>
    </div>
  );
}

function ScheduleForm({ c, onSaved }: { c: Course; onSaved: (c: Course) => void }) {
  const [minutes, setMinutes] = useState(c.plan.daily_minutes);
  const [days, setDays] = useState(c.plan.study_days);
  const [end, setEnd] = useState(c.plan.target_end);
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    try { onSaved(await api<Course>(`/courses/${c.id}/schedule`, "PUT", { daily_minutes: minutes, study_days: days, target_end: end })); } catch { setBusy(false); }
  }
  return (
    <div className="stack">
      <label className="field">Finish by<input type="date" value={end} onChange={(e) => setEnd(e.target.value)} /></label>
      <div className="stack" style={{ gap: 6 }}><div className="row between"><b style={{ fontSize: "0.92rem" }}>Daily time</b><span className="tag">{minutes} min</span></div><input type="range" min={10} max={120} step={5} value={minutes} onChange={(e) => setMinutes(+e.target.value)} aria-label="Minutes per day" /></div>
      <div className="days">{WEEKDAYS.map((d, i) => <button key={d} aria-label={d} aria-pressed={days.includes(i)} onClick={() => setDays(days.includes(i) ? days.filter((x) => x !== i) : [...days, i].sort())}>{d.slice(0, 2)}</button>)}</div>
      <button className="btn" onClick={save} disabled={busy || !days.length}>{busy ? "Rebuilding…" : "Rebuild my plan"}</button>
    </div>
  );
}

export function ChapterPage() {
  const { id, index } = useParams();
  const [sp] = useSearchParams();
  const relearn = sp.get("relearn") === "1";
  const nav = useNavigate();
  const [rec, setRec] = useState<LessonRecord | null>(null);
  const [error, setError] = useState("");
  const [count, setCount] = useState(0);
  useEffect(() => {
    setRec(null); setError("");
    api<Course>(`/courses/${id}`).then((c) => setCount(c.chapters.length)).catch(() => {});
    api<LessonRecord>(`/courses/${id}/chapters/${index}/${relearn ? "relearn" : "lesson"}`, "POST", undefined, { timeout: AI_TIMEOUT }).then(setRec).catch((e) => setError(e.message));
  }, [id, index, relearn]);
  if (error) return <div className="panel"><Empty emoji="🧭" title="Couldn't open this chapter">{error}<Link to={`/app/courses/${id}`} className="btn ghost">Back to course</Link></Empty></div>;
  if (!rec) return <Building title={relearn ? "Writing a simpler version" : "Preparing this chapter"} onCancel={() => nav(`/app/courses/${id}`)} />;
  const i = Number(index);
  return (
    <LessonPlayer key={rec.id} record={rec} actions={{
      exit: () => nav(`/app/courses/${id}`),
      nextChapter: i + 1 < count ? () => nav(`/app/courses/${id}/chapter/${i + 1}`) : undefined,
    }} />
  );
}
