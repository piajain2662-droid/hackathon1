import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, Clock, Flame, Play, Star } from "lucide-react";
import { api, COURSE_COLORS, relDay, type Course, type Plan } from "../api";
import { useApp } from "../app";
import { cleanTitle } from "./Planner";
import { Bar, Empty, Ring } from "../ui";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export function Home() {
  const { me, stats } = useApp();
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [courses, setCourses] = useState<Course[] | null>(null);
  useEffect(() => {
    api<Plan>("/plan").then(setPlan).catch(() => {});
    api<{ courses: Course[] }>("/courses").then((r) => setCourses(r.courses)).catch(() => setCourses([]));
  }, []);
  const ask = (goal: string) => nav("/app/learn", { state: { goal, auto: true } });
  const today = plan ? plan.sessions.filter((s) => s.due === plan.today) : [];
  const colorOf = (cid: number | null) => { const i = plan?.courses.findIndex((c) => c.id === cid) ?? -1; return cid && i >= 0 ? COURSE_COLORS[i % COURSE_COLORS.length] : "#F59E0B"; };
  const active = courses?.find((c) => c.chapters.some((x) => !x.completed));
  const nextIdx = active ? active.chapters.findIndex((x) => !x.completed) : -1;
  const first = me!.name.split(" ")[0];
  const quick = me!.ai.mode === "demo" ? ["What is the solar system?", "Photosynthesis", "Binary search"] : ["How do black holes form?", "What is compound interest?", "How does recursion work?"];
  const heatLevel = (xp: number) => (xp === 0 ? "" : xp < 30 ? "l1" : xp < 60 ? "l2" : xp < 100 ? "l3" : "l4");

  return (
    <div className="stack lg">
      <div className="page-head" style={{ marginBottom: 0 }}>
        <div><h1>{greeting()}, {first}</h1><p>{stats && stats.streak > 0 ? `You're on a ${stats.streak}-day streak. Keep it going today.` : "Learn one thing today to start a streak."}</p></div>
      </div>

      <div className="home-grid">
        <section className="panel stack">
          <div className="row between"><h3>Today's plan</h3><Link to="/app/plan" className="link">Planner<ArrowRight size={15} /></Link></div>
          {!plan ? <div className="skeleton" style={{ height: 120 }} /> : today.length === 0 ? (
            <Empty emoji="☀️" title="Nothing scheduled today">
              {plan.sessions.some((s) => !s.done && s.due > plan.today) ? <span className="faint">Next: {plan.sessions.find((s) => !s.done && s.due > plan.today)!.title} · {relDay(plan.sessions.find((s) => !s.done && s.due > plan.today)!.due, plan.today)}</span> : <span className="faint">Build a course and your sessions appear here.</span>}
            </Empty>
          ) : (
            <div>
              {today.map((s) => (
                <div key={s.id} className={"session" + (s.done ? " done" : "")}>
                  <span className="dot" style={{ background: colorOf(s.course) }} />
                  <div><div className="s-title">{cleanTitle(s.title)}</div></div>
                  {s.done ? <span className="tag mint"><Check size={13} />Done</span> : s.course !== null && s.chapter !== null ? <button className="btn sm" onClick={() => nav(`/app/courses/${s.course}/chapter/${s.chapter}${s.title.startsWith("Re-learn") ? "?relearn=1" : ""}`)}><Play size={14} />Start</button> : <Link className="btn ghost sm" to="/app/plan">Open</Link>}
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="panel goal-card">
          <Ring value={stats?.today_xp ?? 0} max={stats?.goal_xp ?? 50} size={112} stroke={12} color="var(--amber)">
            <div style={{ font: "800 1.5rem var(--display)" }}>{stats?.today_xp ?? 0}</div><div className="faint">of {stats?.goal_xp ?? 50} XP</div>
          </Ring>
          <div className="stack" style={{ gap: "0.5rem" }}>
            <b>Daily goal</b>
            <span className="muted">{(stats?.today_xp ?? 0) >= (stats?.goal_xp ?? 50) ? "Goal reached for today." : "Finish a lesson to fill the ring."}</span>
            <div className="row" style={{ gap: 6 }}>
              <span className="stat-pill fire"><Flame size={16} />{stats?.streak ?? 0} day{stats?.streak === 1 ? "" : "s"}</span>
              <span className="stat-pill xp"><Star size={16} />Level {stats?.level ?? 1}</span>
            </div>
            {stats && <><Bar value={stats.level_xp} max={stats.level_span} /><span className="faint">{stats.level_span - stats.level_xp} XP to level {stats.level + 1}</span></>}
          </div>
        </div>
      </div>
    </div>
  );
}
