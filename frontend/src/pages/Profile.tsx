import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Award, Camera, Lock, LogOut, Trash2 } from "lucide-react";
import { api, WEEKDAYS, type Me } from "../api";
import { useApp } from "../app";
import { Avatar, BadgeTile } from "../ui";

/** Crop to a centred square and shrink to 320px so uploads stay small and fast. */
async function squareImage(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error("That file isn't a picture we can read.")); i.src = url; });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 320;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 320, 320);
    return await new Promise<Blob>((ok, bad) => canvas.toBlob((b) => (b ? ok(b) : bad(new Error("Couldn't process the picture."))), "image/jpeg", 0.88));
  } finally { URL.revokeObjectURL(url); }
}

function AvatarEditor() {
  const { me, setMe, toast } = useApp();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function pick(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast("Choose an image file (JPG, PNG or WebP).", true); return; }
    setBusy(true);
    try {
      const blob = await squareImage(file);
      const form = new FormData();
      form.append("file", blob, "avatar.jpg");
      const res = await fetch("/api/me/avatar", { method: "POST", body: form, credentials: "same-origin" });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.detail ?? "Upload failed. Try again.");
      setMe(data); toast("Profile picture updated 📸");
    } catch (e) { toast((e as Error).message, true); }
    setBusy(false);
    if (input.current) input.current.value = "";
  }
  return (
    <div className={"avatar-edit" + (busy ? " busy" : "")}
      onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files?.[0]); }}>
      <button type="button" className="avatar-edit-btn" onClick={() => input.current?.click()} aria-label="Change profile picture" title="Change profile picture">
        <Avatar me={me} size={96} />
        <span className="avatar-cam"><Camera size={18} /></span>
      </button>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => pick(e.target.files?.[0])} />
      {me?.avatar && (
        <button type="button" className="avatar-remove" aria-label="Remove profile picture" title="Remove picture"
          onClick={async () => { try { setMe(await api<Me>("/me/avatar", "DELETE")); toast("Picture removed"); } catch (e) { toast((e as Error).message, true); } }}>
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
}

export function Profile() {
  const { me, stats, setMe, toast } = useApp();
  const nav = useNavigate();
  const s = me!.settings;
  const [name, setName] = useState(me!.name);
  const [age, setAge] = useState(s.age_group);
  const [level, setLevel] = useState(s.level);
  const [language, setLanguage] = useState(s.language);
  const [program, setProgram] = useState(s.program);
  const [minutes, setMinutes] = useState(s.daily_minutes);
  const [days, setDays] = useState(s.study_days);
  const [goal, setGoal] = useState(s.daily_goal_xp);
  const [busy, setBusy] = useState(false);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    try {
      const m = await api<Me>("/me/settings", "PUT", { name, age_group: age, level, language, program, interests: s.interests, daily_minutes: minutes, study_days: days, daily_goal_xp: goal, onboarded: true });
      setMe(m); toast("Settings saved");
    } catch (x) { toast((x as Error).message, true); }
    setBusy(false);
  }
  return (
    <div className="stack lg">
      <div className="panel row profile-head" style={{ gap: "1.25rem" }}>
        <AvatarEditor />
        <div style={{ flex: 1 }}><h1>{me!.name}</h1><p className="faint">{me!.email} · {me!.role === "teacher" ? "Educator" : `Level ${stats?.level ?? 1} · ${stats?.xp ?? 0} XP`}</p>
          <p className="faint" style={{ marginTop: 4 }}>{me!.avatar ? "Click your picture to change it." : "Click the circle (or drop a photo on it) to add a profile picture."}</p></div>
        <button className="btn ghost" onClick={async () => { await api("/auth/logout", "POST").catch(() => {}); setMe(null); nav("/"); }}><LogOut size={16} />Log out</button>
      </div>
      {me!.role === "student" && (
        <div className="row">
          <Link className="btn ghost" to="/app/progress">Progress and badges</Link>
          <Link className="btn ghost" to="/app/classes">Classes</Link>
        </div>
      )}
      <form className="panel stack lg" onSubmit={save}>
        <h2>Learning preferences</h2>
        <div className="grid2">
          <label className="field">Name<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} /></label>
          <label className="field">Course or program <small>helps pick relevant examples</small><input value={program} onChange={(e) => setProgram(e.target.value)} maxLength={100} placeholder="BTech CSE, Class 8, MBA…" /></label>
          <label className="field">Lessons written for<select value={age} onChange={(e) => setAge(e.target.value as any)}><option value="child">A child (under 13)</option><option value="teen">A teen (13 to 18)</option><option value="adult">An adult</option></select></label>
          <label className="field">Usual level<select value={level} onChange={(e) => setLevel(e.target.value)}>{["Beginner", "Some basics", "Intermediate", "Advanced"].map((l) => <option key={l}>{l}</option>)}</select></label>
          <label className="field">Language<select value={language} onChange={(e) => setLanguage(e.target.value as any)}><option>English</option><option>Hindi</option><option>Telugu</option></select></label>
          <label className="field">Daily XP goal<select value={goal} onChange={(e) => setGoal(+e.target.value)}>{[30, 50, 80, 120].map((g) => <option key={g} value={g}>{g} XP</option>)}</select></label>
        </div>
        {me!.role === "student" && (
          <div className="grid2">
            <div className="stack"><b>Study days</b><div className="days">{WEEKDAYS.map((d, i) => <button type="button" key={d} aria-label={d} aria-pressed={days.includes(i)} onClick={() => setDays(days.includes(i) ? days.filter((x) => x !== i) : [...days, i].sort())}>{d.slice(0, 2)}</button>)}</div></div>
            <div className="stack"><div className="row between"><b>Time per study day</b><span className="tag">{minutes} min</span></div><input type="range" min={10} max={120} step={5} value={minutes} onChange={(e) => setMinutes(+e.target.value)} aria-label="Minutes per day" /><span className="faint">Used for new courses. Change an existing course's schedule on its page.</span></div>
          </div>
        )}
        <div><button className="btn" disabled={busy}>{busy ? "Saving…" : "Save settings"}</button></div>
      </form>
      {stats && (
        <section className="panel stack">
          <h2>Badges</h2>
          <div className="badges2">
            {stats.badges.map((b) => <BadgeTile key={b.key} b={b} />)}
          </div>
        </section>
      )}
    </div>
  );
}
