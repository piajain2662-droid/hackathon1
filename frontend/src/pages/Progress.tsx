import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Award, Lock, Wand2 } from "lucide-react";
import { api } from "../api";
import { useApp } from "../app";
import { Bar, Loading, Ring, BadgeTile } from "../ui";

export function Progress() {
  const { stats } = useApp();
  const nav = useNavigate();
  const [weak, setWeak] = useState<any[] | null>(null);
  useEffect(() => { api<{ topics: any[] }>("/me/weak").then((r) => setWeak(r.topics)).catch(() => setWeak([])); }, []);
  if (!stats) return <Loading />;
  const lvl = (xp: number) => (xp === 0 ? "" : xp < 30 ? "l1" : xp < 60 ? "l2" : xp < 100 ? "l3" : "l4");
  return (
    <div className="stack lg">
      <div className="page-head" style={{ marginBottom: 0 }}><h1>Progress</h1></div>
      <div className="grid3">
        <div className="panel row"><Ring value={stats.level_xp} max={stats.level_span} size={84} stroke={9}><b style={{ font: "800 1.4rem var(--display)" }}>{stats.level}</b></Ring><div><b>Level {stats.level}</b><div className="faint">{stats.level_span - stats.level_xp} XP to next</div></div></div>
        <div className="panel stack"><b>🔥 {stats.streak}-day streak</b><span className="faint">Learn something every day to keep it.</span></div>
        <div className="panel stack"><b>⭐ {stats.xp} XP</b><Bar value={stats.today_xp} max={stats.goal_xp} /><span className="faint">{stats.today_xp}/{stats.goal_xp} XP today</span></div>
      </div>
      <section className="panel stack">
        <h3>Your last 12 weeks</h3>
        <div style={{ overflowX: "auto" }}><div className="heat" style={{ gridTemplateRows: "repeat(7, 16px)", gridAutoColumns: "16px", gap: 4 }}>{stats.heatmap.map((h) => <i key={h.day} className={lvl(h.xp)} title={`${h.day}: ${h.xp} XP`} />)}</div></div>
        <div className="row">
          <span className="tag grey">{stats.lessons} lesson{stats.lessons === 1 ? "" : "s"}</span>
          <span className="tag grey">{stats.chapters} chapter{stats.chapters === 1 ? "" : "s"}</span>
          {stats.accuracy !== null && <span className="tag grey">{stats.accuracy}% accuracy</span>}
        </div>
      </section>
      <section className="panel stack">
        <div><h3>Weak topics</h3><p className="faint" style={{ marginTop: 4 }}>Built from the quiz questions you got wrong. Revise one and it drops off the list once you get it right.</p></div>
        {weak === null ? <Loading /> : weak.length === 0 ? <p className="faint">No weak spots yet. Questions you get wrong will show up here so you can revise them.</p> : weak.map((w) => (
          <div key={w.lesson} className="session">
            <span className="dot" style={{ background: w.misses >= 3 ? "var(--coral)" : "var(--amber)" }} />
            <div><div className="s-title">{w.topic}</div><div className="faint">{w.misses} wrong answer{w.misses === 1 ? "" : "s"} · {w.questions} question{w.questions === 1 ? "" : "s"} to revise</div></div>
            <button className="btn sm" onClick={() => w.course ? nav(`/app/courses/${w.course}/chapter/${w.chapter}?relearn=1`) : nav("/app/learn", { state: { goal: w.goal, lmode: "simpler", auto: true } })}><Wand2 size={14} />Revise simply</button>
          </div>
        ))}
      </section>
      <section className="panel stack">
        <h3>Badges</h3>
        <div className="badges2">
          {stats.badges.map((b) => <BadgeTile key={b.key} b={b} />)}
        </div>
      </section>
    </div>
  );
}
