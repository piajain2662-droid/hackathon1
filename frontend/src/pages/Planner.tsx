import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarClock, Check, ChevronLeft, ChevronRight, FastForward, Play, Plus, Trash2, Undo2, X } from "lucide-react";
import { addDays, api, COURSE_COLORS, iso, nice, parseDay, relDay, WEEKDAYS, type Plan, type PlanEvent, type Session } from "../api";
import { useApp } from "../app";
import { Loading } from "../ui";

export function cleanTitle(t: string) {
  return t.replace(/^Ch (\d+) · /, "Chapter $1 · ").replace(/^Quick review · /, "Review · ").replace(/^Review: /, "Review · ");
}

function kindLabel(s: Session) {
  if (s.title.startsWith("Re-learn")) return "Re-learn";
  if (s.kind === "review") return "Review";
  return s.course ? "Chapter" : "Personal";
}

export function Planner() {
  const { toast, refresh } = useApp();
  const nav = useNavigate();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [sel, setSel] = useState<string>(iso(new Date()));
  const [banner, setBanner] = useState<PlanEvent[]>([]);
  const [adding, setAdding] = useState(false);
  const [view, setView] = useState<"week" | "month">("week");
  const [offset, setOffset] = useState(0);
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [dragId, setDragId] = useState<number | null>(null);
  const [overDay, setOverDay] = useState<string | null>(null);

  const load = async () => {
    const p = await api<Plan>("/plan");
    setPlan(p);
    if (p.new_events.length) setBanner(p.new_events);
  };
  useEffect(() => { load().catch((e) => toast(e.message, true)); }, []);
  const color = useMemo(() => {
    const m: Record<number, string> = {};
    plan?.courses.forEach((c, i) => (m[c.id] = COURSE_COLORS[i % COURSE_COLORS.length]));
    return (s: Session) => (s.course ? m[s.course] ?? COURSE_COLORS[0] : s.kind === "review" ? "#b7791f" : "#6b7280");
  }, [plan]);
  if (!plan) return <Loading />;

  const byDay: Record<string, Session[]> = {};
  plan.sessions.forEach((s) => (byDay[s.due] ??= []).push(s));
  const studyDays = new Set(plan.settings.study_days);
  const isStudyDay = (d: string) => studyDays.has((parseDay(d).getDay() + 6) % 7);
  const today = plan.today;
  const todayList = byDay[today] ?? [];
  const todayDone = todayList.filter((s) => s.done).length;
  const overdue = plan.sessions.filter((x) => !x.done && x.due < today);
  const days = Array.from({ length: 7 }, (_, i) => iso(addDays(parseDay(today), offset + i)));
  const daySessions = byDay[sel] ?? [];

  async function act(path: string, method = "POST", body?: unknown, msg?: string) {
    try {
      const r = await api<any>(path, method, body);
      const evs = r?.event ? [r.event] : r?.events ?? [];
      if (evs.length) setBanner(evs);
      if (msg) toast(msg);
      await load(); refresh();
    } catch (e) { toast((e as Error).message, true); }
  }
  function start(s: Session) {
    nav(`/app/courses/${s.course}/chapter/${s.chapter}${s.title.startsWith("Re-learn") ? "?relearn=1" : ""}`);
  }
  async function drop(day: string) {
    const s = plan!.sessions.find((x) => x.id === dragId);
    setDragId(null); setOverDay(null);
    if (!s || s.due === day) return;
    if (day < today) { toast("You can't move a session into the past.", true); return; }
    await act(`/plan/tasks/${s.id}`, "PUT", { due: day }, `Moved to ${relDay(day, today)}`);
    setSel(day);
  }
  const dropProps = (d: string) => ({
    onDragOver: (e: React.DragEvent) => { if (dragId !== null) { e.preventDefault(); setOverDay(d); } },
    onDragLeave: () => setOverDay(null),
    onDrop: () => drop(d),
  });

  const item = (s: Session) => {
    const late = !s.done && s.due < today;
    const chapter = s.course !== null && s.chapter !== null;
    return (
      <motion.li layout key={s.id} className={"pl-item" + (s.done ? " done" : "") + (late ? " late" : "")} style={{ ["--c" as any]: color(s) }}
        draggable={!s.done} onDragStart={() => setDragId(s.id)} onDragEnd={() => { setDragId(null); setOverDay(null); }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        {chapter ? (
          <span className={"pl-check" + (s.done ? " on" : "")} aria-hidden="true">{s.done && <Check size={14} strokeWidth={3} />}</span>
        ) : (
          <button className={"pl-check" + (s.done ? " on" : "")} aria-label={s.done ? "Mark not done" : "Mark done"}
            onClick={() => act(`/plan/tasks/${s.id}/done`, "POST", undefined, s.done ? undefined : "Marked as done")}>
            {s.done && <Check size={14} strokeWidth={3} />}
          </button>
        )}
        <div className="pl-body">
          <span className="pl-title">{cleanTitle(s.title)}</span>
          <span className="pl-sub">{kindLabel(s)}{s.course_title ? ` · ${s.course_title}` : ""}{late ? ` · from ${relDay(s.due, today).toLowerCase()}` : ""}</span>
        </div>
        <div className="pl-actions">
          {!s.done && chapter && <button className="btn sm" onClick={() => start(s)}><Play size={13} />Start</button>}
          {!s.done && <button className="icon-btn sm" title="Can't today" aria-label="Can't today" onClick={() => act(`/plan/tasks/${s.id}/skip`)}><FastForward size={15} /></button>}
          {!s.done && s.course === null && <button className="icon-btn sm" title="Delete" aria-label="Delete session" onClick={() => act(`/plan/tasks/${s.id}`, "DELETE", undefined, "Session removed")}><Trash2 size={15} /></button>}
          {s.done && s.course === null && <button className="icon-btn sm" title="Undo" aria-label="Undo" onClick={() => act(`/plan/tasks/${s.id}/done`)}><Undo2 size={15} /></button>}
        </div>
      </motion.li>
    );
  };

  const first = new Date(month);
  const lead = (first.getDay() + 6) % 7;
  const cells = Array.from({ length: 42 }, (_, i) => addDays(first, i - lead));

  return (
    <div className="pl">
      <header className="pl-head">
        <div>
          <h1>Planner</h1>
          <p className="muted">
            {parseDay(today).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}
            {todayList.length > 0 && ` · ${todayDone} of ${todayList.length} done today`}
          </p>
        </div>
        <div className="row">
          <div className="seg" role="group" aria-label="View">
            <button aria-pressed={view === "week"} onClick={() => setView("week")}>Week</button>
            <button aria-pressed={view === "month"} onClick={() => setView("month")}>Month</button>
          </div>
          <button className="btn" onClick={() => setAdding(!adding)}><Plus size={17} />Add</button>
        </div>
      </header>

      <AnimatePresence>
        {banner.map((e, i) => (
          <motion.div key={i + e.message} className="pl-banner" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <CalendarClock size={18} />
            <p><b>Plan updated{e.course ? ` · ${e.course}` : ""}.</b> {e.message}{e.finish_after ? ` Finishes ${nice(e.finish_after, { day: "numeric", month: "short" })}.` : ""}</p>
            <button className="icon-btn sm" onClick={() => setBanner(banner.filter((x) => x !== e))} aria-label="Dismiss"><X size={15} /></button>
          </motion.div>
        ))}
      </AnimatePresence>

      <AnimatePresence>{adding && <AddSession today={today} defaultDay={sel >= today ? sel : today} onDone={async (ok) => { setAdding(false); if (ok) { toast("Session added"); await load(); } }} />}</AnimatePresence>

      <div className="pl-grid">
        <section className="pl-main">
          {view === "week" ? (
            <div className="pl-week">
              <button className="icon-btn sm" aria-label="Previous week" disabled={offset <= -7} onClick={() => setOffset(offset - 7)}><ChevronLeft size={17} /></button>
              <div className="pl-days">
                {days.map((d) => {
                  const list = byDay[d] ?? [], dt = parseDay(d);
                  const all = list.length > 0 && list.every((x) => x.done);
                  return (
                    <button key={d} {...dropProps(d)} onClick={() => setSel(d)} aria-label={`${nice(d)}: ${list.length} sessions`}
                      className={"pl-day" + (d === sel ? " sel" : "") + (d === today ? " today" : "") + (!isStudyDay(d) ? " rest" : "") + (overDay === d ? " over" : "")}>
                      <span className="pl-dow">{WEEKDAYS[(dt.getDay() + 6) % 7]}</span>
                      <span className="pl-num">{dt.getDate()}</span>
                      <span className="pl-marks">{all ? <Check size={12} strokeWidth={3} /> : list.slice(0, 3).map((s) => <i key={s.id} style={{ background: color(s) }} />)}</span>
                    </button>
                  );
                })}
              </div>
              <button className="icon-btn sm" aria-label="Next week" disabled={offset >= 28} onClick={() => setOffset(offset + 7)}><ChevronRight size={17} /></button>
            </div>
          ) : (
            <div className="pl-month">
              <div className="row between">
                <b>{month.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</b>
                <div className="row" style={{ gap: 6 }}>
                  <button className="icon-btn sm" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label="Previous month"><ChevronLeft size={17} /></button>
                  <button className="btn ghost sm" onClick={() => { const d = new Date(); setMonth(new Date(d.getFullYear(), d.getMonth(), 1)); setSel(today); }}>Today</button>
                  <button className="icon-btn sm" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label="Next month"><ChevronRight size={17} /></button>
                </div>
              </div>
              <div className="pl-cal">
                {WEEKDAYS.map((d) => <div key={d} className="pl-cal-dow">{d}</div>)}
                {cells.map((d) => {
                  const k = iso(d), list = byDay[k] ?? [];
                  return (
                    <button key={k} {...dropProps(k)} onClick={() => setSel(k)} aria-label={`${nice(k)}: ${list.length} sessions`}
                      className={"pl-cell" + (d.getMonth() !== month.getMonth() ? " out" : "") + (k === today ? " today" : "") + (k === sel ? " sel" : "") + (!isStudyDay(k) ? " rest" : "") + (overDay === k ? " over" : "")}>
                      <span className="pl-cell-n">{d.getDate()}</span>
                      {list.slice(0, 2).map((s) => <span key={s.id} className={"pl-ev" + (s.done ? " done" : "")} style={{ ["--c" as any]: color(s) }}>{cleanTitle(s.title).replace(/^Chapter \d+ · /, "")}</span>)}
                      {list.length > 2 && <span className="pl-more">+{list.length - 2}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="pl-dayhead">
            <h2>{relDay(sel, today)}</h2>
            {sel !== today && <span className="muted">{nice(sel, { weekday: "long", day: "numeric", month: "long" })}</span>}
          </div>

          {sel === today && overdue.length > 0 && (
            <>
              <p className="pl-label">Catch up</p>
              <ul className="pl-list"><AnimatePresence>{overdue.map(item)}</AnimatePresence></ul>
            </>
          )}
          {daySessions.length > 0 ? (
            <ul className="pl-list"><AnimatePresence>{daySessions.map(item)}</AnimatePresence></ul>
          ) : (
            <div className="pl-empty">
              <p>{isStudyDay(sel) ? "Nothing planned." : "Rest day."}</p>
              {sel >= today && <button className="link" onClick={() => setAdding(true)}><Plus size={14} />Add a session</button>}
            </div>
          )}
        </section>

        <aside className="pl-side">
          <p className="pl-label">Courses</p>
          {plan.courses.length === 0 ? (
            <p className="muted">No courses yet. <button className="link" onClick={() => nav("/app/learn", { state: { kind: "course" } })}>Plan one</button></p>
          ) : (
            <ul className="pl-courses">
              {plan.courses.map((c, i) => (
                <li key={c.id}>
                  <button onClick={() => nav(`/app/courses/${c.id}`)} style={{ ["--c" as any]: COURSE_COLORS[i % COURSE_COLORS.length] }}>
                    <span className="pl-course-top"><b>{c.title}</b><span className={c.plan.over ? "pl-behind" : "muted"}>{c.plan.over ? "Behind" : `${c.done}/${c.chapters}`}</span></span>
                    <span className="pl-bar"><i style={{ width: `${c.chapters ? (100 * c.done) / c.chapters : 0}%` }} /></span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}

function AddSession({ today, defaultDay, onDone }: { today: string; defaultDay: string; onDone: (ok: boolean) => void }) {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState(defaultDay);
  const [err, setErr] = useState("");
  return (
    <motion.form className="pl-add" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} onSubmit={async (e) => {
      e.preventDefault();
      try { await api("/plan/tasks", "POST", { title, due, minutes: 30 }); onDone(true); } catch (x) { setErr((x as Error).message); }
    }}>
      <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required minLength={2} maxLength={100} placeholder="What will you study?" autoFocus />
      <input className="input" type="date" value={due} min={today} onChange={(e) => setDue(e.target.value)} aria-label="Day" />
      <button className="btn">Add</button>
      <button type="button" className="btn ghost" onClick={() => onDone(false)}>Cancel</button>
      {err && <p className="alert" style={{ gridColumn: "1 / -1" }}>{err}</p>}
    </motion.form>
  );
}
