import { useEffect, useState, type ReactNode } from "react";
import { Moon, Sun } from "lucide-react";

export function Logo({ size = 32, light = false }: { size?: number; light?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="18" style={{ fill: light ? "#fff" : "var(--btn)" }} />
      <path d="M18 46c4-15 13-24 28-26-2 13-11 23-28 26z" style={{ fill: "var(--primary)" }} />
      <path d="M18 46l15-15" style={{ stroke: light ? "#111827" : "var(--btn)" }} strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function Ring({ value, max, size = 72, stroke = 8, color = "var(--primary)", children }: { value: number; max: number; size?: number; stroke?: number; color?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const pct = max ? Math.min(1, value / max) : 0;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: "stroke-dashoffset .8s cubic-bezier(.2,.7,.2,1)" }} />
      </svg>
      <div className="ring-label">{children}</div>
    </div>
  );
}

export function Bar({ value, max, mint }: { value: number; max: number; mint?: boolean }) {
  return <div className={"bar" + (mint ? " mint" : "")} role="progressbar" aria-valuenow={value} aria-valuemax={max}><i style={{ width: `${max ? Math.min(100, (100 * value) / max) : 0}%` }} /></div>;
}

export function Dots() { return <span className="dots" aria-hidden="true"><i /><i /><i /></span>; }

export function Loading({ text = "Loading…" }: { text?: string }) {
  return <div className="loader" role="status"><Dots /><span>{text}</span></div>;
}

export function Building({ title = "Writing your lesson", topic, onCancel }: { title?: string; topic?: string; onCancel?: () => void }) {
  const [sec, setSec] = useState(0);
  useEffect(() => { const t = setInterval(() => setSec((x) => x + 1), 1000); return () => clearInterval(t); }, []);
  return (
    <div className="building-wrap" role="status" aria-live="polite">
      <div className="row between">
        <div><h2>{title}</h2>{topic && <p className="muted" style={{ marginTop: 6 }}>{topic}</p>}</div>
        <span className="tag grey">{sec}s</span>
      </div>
      <div className="stage" style={{ minHeight: 320 }}>
        <div className="skeleton" style={{ width: 64, height: 64, borderRadius: 18 }} />
        <div className="skeleton" style={{ width: "55%", height: 34 }} />
        <div className="skeleton" style={{ width: "90%", height: 16 }} />
        <div className="skeleton" style={{ width: "80%", height: 16 }} />
        <div className="row" style={{ gap: 8 }}>{[90, 120, 100].map((w) => <div key={w} className="skeleton" style={{ width: w, height: 26, borderRadius: 99 }} />)}</div>
      </div>
      <div className="row between">
        <span className="faint">{sec < 25 ? "Usually ready in 10 to 30 seconds." : sec < 60 ? "Still working. Longer topics take a little more time." : "Taking longer than usual. Trying a backup if one is set up."}</span>
        {onCancel && <button className="btn ghost sm" onClick={onCancel}>Cancel</button>}
      </div>
    </div>
  );
}

export function Empty({ emoji, title, children }: { emoji: string; title: string; children?: ReactNode }) {
  return <div className="empty"><div className="big-emoji" aria-hidden="true">{emoji}</div><h3>{title}</h3>{children}</div>;
}

export function Highlighted({ text, phrase, animate = true }: { text: string; phrase?: string; animate?: boolean }) {
  if (!phrase || !text.includes(phrase)) return <>{text}</>;
  const [a, ...rest] = text.split(phrase);
  return <>{a}<mark className={animate ? "hl-anim" : ""}>{phrase}</mark>{rest.join(phrase)}</>;
}

export function Avatar({ me, size = 38, className = "" }: { me: { id: number; name: string; avatar?: string | null } | null; size?: number; className?: string }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [me?.avatar]);
  const style = { width: size, height: size, fontSize: size * 0.38 };
  if (me?.avatar && !broken) return <img className={"avatar img " + className} style={style} src={`/api/avatars/${me.id}?v=${me.avatar}`} alt="" onError={() => setBroken(true)} />;
  return <span className={"avatar " + className} style={style}>{initials(me?.name ?? "")}</span>;
}

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
}

export function initTheme() {
  let t: string | null = null;
  try { t = localStorage.getItem("evolved-theme"); } catch {}
  if (!t) t = window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.theme = t;
}

export function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark");
  const flip = () => {
    const t = dark ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("evolved-theme", t); } catch {}
    setDark(!dark);
  };
  return <button className="icon-btn theme-btn" onClick={flip} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} title="Theme">{dark ? <Sun size={16} /> : <Moon size={16} />}</button>;
}

const BADGE_STYLE: Record<string, [string, string, string]> = {
  first: ["🚀", "#2f7d5b", "#2f7d5b"], perfect: ["💯", "#a16207", "#a16207"], streak3: ["🔥", "#c2410c", "#c2410c"],
  five: ["🧠", "#0f766e", "#0f766e"], chapter: ["🏔️", "#475569", "#475569"], streak7: ["⚡", "#be123c", "#be123c"],
};
export function BadgeTile({ b }: { b: { key: string; name: string; earned: boolean; hint: string } }) {
  const [emoji, c1, c2] = BADGE_STYLE[b.key] ?? ["⭐", "#2f7d5b", "#2f7d5b"];
  return (
    <div className={"badge2" + (b.earned ? " earned" : "")} style={b.earned ? { background: `linear-gradient(135deg, ${c1}, ${c2})` } : undefined} title={b.hint}>
      <span className="b2-emoji">{b.earned ? emoji : "🔒"}</span>
      <b>{b.name}</b>
      <span className="b2-hint">{b.earned ? "Earned" : b.hint}</span>
    </div>
  );
}
