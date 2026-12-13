import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Brain, CalendarClock, Check, Languages, Lightbulb, MessageCircle, Network, Route, X } from "lucide-react";
import { api } from "../api";
import { useApp } from "../app";
import { Logo, ThemeToggle } from "../ui";
import { HeroWordmark, Reveal, ScrollWords, TopicWall, useSmoothScroll } from "./LandingMotion";

const DEMO_TABS = ["Explain", "Diagram", "Quiz"] as const;

function HeroDemo() {
  const [tab, setTab] = useState<(typeof DEMO_TABS)[number]>("Explain");
  const [pick, setPick] = useState<string | null>(null);
  return (
    <div className="demo-stage">
      <div className="demo-card">
        <div className="demo-top">
          <span className="demo-emoji" aria-hidden="true">🌱</span>
          <div><h3>Photosynthesis</h3><span className="faint">Beginner · 5 questions</span></div>
        </div>
        <div className="demo-tabs" role="tablist">
          {DEMO_TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className="chip" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }} style={{ minHeight: 210 }}>
            {tab === "Explain" && (
              <p style={{ fontSize: "1.08rem", lineHeight: 1.7 }}>
                Plants take in carbon dioxide through tiny pores and water through their roots. Using sunlight, they combine them
                into <mark className="hl-anim">glucose and release oxygen</mark> as a by-product. That oxygen is in every breath you take.
              </p>
            )}
            {tab === "Diagram" && (
              <svg viewBox="0 0 460 200" style={{ width: "100%" }} role="img" aria-label="Light, water and carbon dioxide flow into the leaf, producing glucose and oxygen">
                <defs><marker id="ha" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#161A33" /></marker></defs>
                {[["Light + H₂O + CO₂", 10, "#E8EBFF"], ["Leaf (chloroplast)", 165, "#DDF6EA"], ["Glucose + O₂", 320, "#FFF6C7"]].map(([t, x, f], i) => (
                  <g key={i}>
                    <rect x={x as number} y={70} width={130} height={60} rx={14} fill={f as string} stroke="#161A33" strokeWidth={2} />
                    <text x={(x as number) + 65} y={105} textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="Atkinson Hyperlegible">{t as string}</text>
                  </g>
                ))}
                <path d="M142 100 L161 100" stroke="#161A33" strokeWidth={2.5} markerEnd="url(#ha)" />
                <path d="M297 100 L316 100" stroke="#161A33" strokeWidth={2.5} markerEnd="url(#ha)" />
                <text x="230" y="170" textAnchor="middle" fontSize="12" fill="#4A5072" fontFamily="Atkinson Hyperlegible">Tap any box in a real lesson to see more</text>
              </svg>
            )}
            {tab === "Quiz" && (
              <div className="stack" style={{ gap: "0.5rem" }}>
                <b>Which gas do plants release?</b>
                {["Carbon dioxide", "Oxygen", "Nitrogen"].map((c) => (
                  <button key={c} className={"option" + (pick ? (c === "Oxygen" ? " right" : c === pick ? " wrong" : "") : "")} disabled={!!pick} onClick={() => setPick(c)}
                    style={{ gridTemplateColumns: "1fr auto", padding: "0.6rem 0.9rem" }}>
                    <span>{c}</span>{pick && c === "Oxygen" ? <Check size={18} color="var(--mint)" /> : pick === c ? <X size={18} color="var(--coral)" /> : <span />}
                  </button>
                ))}
                {pick && <span className="faint">{pick === "Oxygen" ? "+10 XP. Oxygen comes from splitting water." : "Oxygen comes from splitting water. Try the full lesson!"}</span>}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="sticker a">🔥 4-day streak</div>
      <div className="sticker b">+40 XP</div>
    </div>
  );
}

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function PlannerDemo() {
  const [missed, setMissed] = useState(false);
  const base = ["Ch 1", "Ch 2", "Ch 3", "Ch 4", "Ch 5", ""];
  const after = ["Ch 1", "—", "Ch 2", "Ch 3", "Ch 4", "Ch 5"];
  const plan = missed ? after : base;
  return (
    <div className="panel stack">
      <div className="row between">
        <b>Python course · this week</b>
        <button className="btn sm" onClick={() => setMissed(!missed)}>{missed ? "Reset" : "I missed Tuesday"}</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 6 }}>
        {WEEK.map((d, i) => (
          <div key={d} style={{ display: "grid", gap: 6, justifyItems: "center" }}>
            <span className="faint">{d}</span>
            <motion.div layout style={{
              width: "100%", height: 54, borderRadius: 12, display: "grid", placeItems: "center", fontWeight: 700,
              background: plan[i] === "—" ? "var(--coral-soft)" : plan[i] ? "var(--primary)" : "var(--bg)",
              color: plan[i] === "—" ? "var(--coral)" : "#fff", border: "1.5px solid var(--line)",
            }}>{plan[i] === "—" ? "Missed" : plan[i]}</motion.div>
          </div>
        ))}
      </div>
      <AnimatePresence>
        {missed && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="plan-change" style={{ maxWidth: "none" }}>
            <CalendarClock size={20} />Timetable updated: 4 sessions moved forward. You still finish on time.
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Landing() {
  const nav = useNavigate();
  const { me, refresh } = useApp();
  useSmoothScroll();
  const [goal, setGoal] = useState("");
  async function tryDemo() {
    try { await api("/auth/demo", "POST"); await refresh(); nav("/app"); } catch (e) { alert((e as Error).message); }
  }

  const start = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (goal.trim()) try { localStorage.setItem("evolved-goal", goal.trim()); } catch {}
    nav(me ? "/app/learn" : "/signup");
  };
  return (
    <div>
      <header className="pub-nav">
        <Link to="/" className="logo"><Logo />EvolvEd</Link>
        <nav>
          <a href="#features" className="hide-sm">Features</a>
          <a href="#planner" className="hide-sm">Planner</a>
          <a href="#teachers" className="hide-sm">For teachers</a>
          <ThemeToggle />
          {me ? <Link className="btn sm" to="/app">Open app</Link> : <><Link to="/login">Log in</Link><Link className="btn sm" to="/signup">Sign up free</Link></>}
        </nav>
      </header>

      <div className="hero-stage">
        <TopicWall onPick={(t) => { try { localStorage.setItem("evolved-goal", t); } catch {} nav(me ? "/app/learn" : "/signup"); }} />
        <HeroWordmark />
      </div>
      <section className="hero3">
        <div className="rule"><span className="mono-label">← Drag through topics · tap one to start →</span></div>
        <div className="hero3-grid">
          <h1>Ask about anything. Learn it the way you <span className="serif">think.</span></h1>
          <div className="stack">
            <p className="muted" style={{ fontSize: "1.08rem" }}>EvolvEd turns any question, or your own PDF, into a short interactive lesson with visuals, a diagram, a mind map and quick checks. Then it keeps your study plan on track when life gets in the way.</p>
            <form className="hero-try" onSubmit={start}>
              <input value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="How do black holes form?" aria-label="What do you want to learn?" />
              <button className="btn">Start learning<ArrowRight size={16} /></button>
            </form>
            {!me && <button className="link" onClick={tryDemo}>Or try the demo account, no sign-up<ArrowRight size={15} /></button>}
          </div>
        </div>
      </section>
      <section className="band statement">
        <span className="mono-label">00 / Why</span>
        <ScrollWords accent={["adapts"]} text="No walls of text. No rigid timetables. Just a tutor that adapts." />
      </section>
      <section className="band planner-demo" style={{ paddingTop: 0 }}>
        <Reveal className="stack">
          <span className="mono-label">01 / A lesson</span>
          <h2>Explained, shown, <span className="serif">then checked.</span></h2>
          <p className="muted">Tap through the tabs. Every lesson has short points, a diagram you can explore and questions with instant feedback.</p>
        </Reveal>
        <Reveal delay={0.15}><HeroDemo /></Reveal>
      </section>

      <section className="band" id="features">
        <span className="mono-label">02 / Features</span>
        <h2>Built to be touched, <span className="serif">not just read.</span></h2>
        <p className="sub">You choose the topic and your level. EvolvEd writes a lesson that explains, shows, and then checks that it stuck.</p>
        <div className="grid3">
          {[
            [Lightbulb, "#FFF6C7", "#B58900", "Key ideas, highlighted", "Short explanations with the important phrase marked, plus an everyday analogy."],
            [Network, "#E8EBFF", "#2633C7", "Diagrams you can explore", "Flows, cycles, trees and comparisons drawn for each topic. Tap a part to learn more."],
            [Brain, "#F0E9FF", "#5B2FC9", "Mind maps", "See the whole topic at a glance and open each branch when you're ready."],
            [Check, "#DDF6EA", "#08744B", "Quizzes in four styles", "Multiple choice, true or false, fill the blank and put-in-order, with instant feedback."],
            [MessageCircle, "#E0F4FD", "#0369A1", "A tutor that answers back", "Stuck? Ask a follow-up by text or voice and get it explained another way."],
            [Languages, "#FFE7E6", "#A32025", "Your level, your language", "Lessons adapt for a child, a teen or an adult, in English, Hindi or Telugu."],
          ].map(([Icon, bg, fg, t, d]: any, i: number) => (
            <Reveal key={t} delay={(i % 3) * 0.08} className="feature">
              <span className="fi" style={{ background: bg, color: fg }}><Icon size={22} /></span>
              <h3>{t}</h3><p className="muted">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="band" id="planner">
        <span className="mono-label">03 / How it works</span>
        <h2>From one question to <span className="serif">a habit.</span></h2>
        <div className="how-grid">
          {[
            ["01", "Ask", "Type, speak or upload a PDF."],
            ["02", "Learn", "Visual cards, a diagram and a mind map."],
            ["03", "Check", "Quick quizzes. Struggle, and it re-teaches simply."],
            ["04", "Plan", "Your timetable adapts when you miss a day."],
          ].map(([n, t, d], i) => (
            <Reveal key={n} delay={i * 0.08} className="how-card">
              <span className="mono-label">{n}</span><h3>{t}</h3><p className="muted">{d}</p>
            </Reveal>
          ))}
        </div>
        <Reveal className="how-plan"><PlannerDemo /></Reveal>
      </section>

      <section className="band" id="teachers">
        <span className="mono-label">04 / For everyone</span>
        <h2>Made for every kind of <span className="serif">learner.</span></h2>
        <p className="sub">The same app works for a curious nine-year-old and an engineer preparing for interviews.</p>
        <Reveal className="audience">
          {[["🧒", "Kids", "Simple words, playful examples, read-aloud and big buttons."], ["🎓", "Students", "Exam prep with courses, streaks and a plan that adapts."], ["💼", "Professionals", "Learn a new skill in 20 minutes a day, on your schedule."], ["🧑‍🏫", "Teachers", "Create classes, assign topics and see who needs help."]].map(([e, t, d]) => (
            <div className="card" key={t}><span className="em" aria-hidden="true">{e}</span><h3>{t}</h3><p className="muted">{d}</p></div>
          ))}
        </Reveal>
      </section>

      <section className="band">
        <Reveal className="cta-band">
          <div><h2>What will you understand today?</h2><p>Create a free account and get your first lesson in under a minute.</p></div>
          <div className="row">{!me && <button className="btn ghost big" onClick={tryDemo}>Try the demo</button>}<Link className="btn yellow big" to={me ? "/app" : "/signup"} style={{ color: "#111827", background: "#fff" }}>Start learning<ArrowRight size={18} /></Link></div>
        </Reveal>
      </section>
      <div className="grain" aria-hidden="true" />
      <footer className="foot"><span>© 2026 EvolvEd AI</span><span>Privacy</span><span>Terms</span><a href="mailto:hello@evolved.app">Contact</a></footer>
    </div>
  );
}
