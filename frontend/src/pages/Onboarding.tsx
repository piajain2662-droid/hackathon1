import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { api, WEEKDAYS, type AgeGroup, type Me } from "../api";
import { useApp } from "../app";
import { Loading, Logo } from "../ui";

const AGES: [AgeGroup, string, string, string][] = [
  ["child", "🧒", "Under 13", "Simple words and playful examples"],
  ["teen", "🧑‍🎓", "13 to 18", "Clear explanations for school"],
  ["adult", "🧑‍💻", "18 and up", "Precise, real-world depth"],
];
const LEVELS = ["Beginner", "Some basics", "Intermediate", "Advanced"];
const INTERESTS = ["Science", "Maths", "Coding", "AI & data", "History", "Languages", "Business", "Space", "Biology", "Exam prep"];

export function Onboarding() {
  const { me, ready, setMe, refresh } = useApp();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [age, setAge] = useState<AgeGroup>("adult");
  const [level, setLevel] = useState("Beginner");
  const [language, setLanguage] = useState<"English" | "Hindi" | "Telugu">("English");
  const [interests, setInterests] = useState<string[]>([]);
  const [minutes, setMinutes] = useState(30);
  const [days, setDays] = useState<number[]>([0, 1, 2, 3, 4, 5]);
  const [busy, setBusy] = useState(false);
  if (!ready) return <Loading />;
  if (!me) return <Navigate to="/login" replace />;
  if (me.role === "teacher") return <Navigate to="/app/classes" replace />;
  async function finish() {
    setBusy(true);
    try {
      const m = await api<Me>("/me/settings", "PUT", { level, age_group: age, language, interests, daily_minutes: minutes, study_days: days, daily_goal_xp: minutes >= 45 ? 80 : 50, onboarded: true });
      setMe(m); await refresh();
      nav("/app/learn");
    } catch { setBusy(false); }
  }
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  return (
    <div className="onb">
      <div className="row between"><span className="logo"><Logo />EvolvEd</span><span className="faint">Step {step + 1} of 3</span></div>
      <div className="onb-steps">{[0, 1, 2].map((i) => <i key={i} className={i <= step ? "on" : ""} />)}</div>
      {step === 0 && (
        <div className="stack lg">
          <div><h1>Hi {me.name.split(" ")[0]}! Who's learning?</h1><p className="muted" style={{ marginTop: 8 }}>This sets how lessons are written. You can change it any time.</p></div>
          <div className="pick-grid">
            {AGES.map(([k, e, t, d]) => <button key={k} className="pick" aria-pressed={age === k} onClick={() => setAge(k)}><span className="em">{e}</span><b>{t}</b><span>{d}</span></button>)}
          </div>
          <div className="stack"><b>Language for lessons</b><div className="chips">{(["English", "Hindi", "Telugu"] as const).map((l) => <button key={l} className="chip" aria-pressed={language === l} onClick={() => setLanguage(l)}>{l}</button>)}</div></div>
        </div>
      )}
      {step === 1 && (
        <div className="stack lg">
          <div><h1>What are you into?</h1><p className="muted" style={{ marginTop: 8 }}>Pick a few. We'll suggest topics you'll enjoy.</p></div>
          <div className="chips">{INTERESTS.map((t) => <button key={t} className="chip" aria-pressed={interests.includes(t)} onClick={() => setInterests(toggle(interests, t))}>{t}</button>)}</div>
          <div className="stack"><b>How much do you already know, usually?</b><div className="chips">{LEVELS.map((l) => <button key={l} className="chip" aria-pressed={level === l} onClick={() => setLevel(l)}>{l}</button>)}</div></div>
        </div>
      )}
      {step === 2 && (
        <div className="stack lg">
          <div><h1>When can you study?</h1><p className="muted" style={{ marginTop: 8 }}>Your courses will be scheduled on these days. Miss one and the plan moves forward automatically.</p></div>
          <div className="stack"><b>Study days</b><div className="days">{WEEKDAYS.map((d, i) => <button key={d} aria-pressed={days.includes(i)} onClick={() => setDays(toggle(days, i).sort())} aria-label={d}>{d.slice(0, 2)}</button>)}</div></div>
          <div className="stack"><div className="row between"><b>Time per study day</b><span className="tag">{minutes} min</span></div><input type="range" min={10} max={120} step={5} value={minutes} onChange={(e) => setMinutes(+e.target.value)} aria-label="Minutes per day" /></div>
        </div>
      )}
      <div className="row between">
        <button className="btn ghost" onClick={() => setStep(step - 1)} disabled={step === 0}><ArrowLeft size={18} />Back</button>
        {step < 2 ? <button className="btn" onClick={() => setStep(step + 1)}>Continue<ArrowRight size={18} /></button>
          : <button className="btn" onClick={finish} disabled={busy || !days.length}>{busy ? "Saving…" : "Start learning"}<ArrowRight size={18} /></button>}
      </div>
    </div>
  );
}
