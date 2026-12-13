import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Check, Copy, Crown, Play, Plus, Trash2, Users } from "lucide-react";
import { AI_TIMEOUT, api, iso, addDays, nice, type LessonRecord } from "../api";
import { useApp } from "../app";
import { Bar, Building, Empty, Loading } from "../ui";

type Status = { state: "not_started" | "started" | "done"; lesson_id: number | null; score: number | null; total: number | null };
type TeacherRoom = { id: number; name: string; code: string; owner: true; students: { id: number; name: string; xp: number }[];
  assignments: { id: number; topic: string; due: string; note: string; done: number; average: number | null; struggling: string[]; status: (Status & { student: string; id: number })[] }[] };
type StudentRoom = { id: number; name: string; teacher: string; owner: false; leaderboard: { name: string; xp: number; me: boolean }[];
  assignments: ({ id: number; topic: string; due: string; note: string } & Status)[] };

export function Classrooms() {
  const { me, toast } = useApp();
  const [rooms, setRooms] = useState<(TeacherRoom | StudentRoom)[] | null>(null);
  const [starting, setStarting] = useState(false);
  const nav = useNavigate();
  const load = () => api<{ rooms: any[] }>("/rooms").then((r) => setRooms(r.rooms)).catch((e) => toast(e.message, true));
  useEffect(() => { load(); }, []);
  const teacher = me!.role === "teacher";
  if (starting) return <Building title="Preparing your assignment" onCancel={() => setStarting(false)} />;
  return (
    <div className="stack lg">
      <div className="page-head" style={{ marginBottom: 0 }}>
        <h1>{teacher ? "Your classrooms" : "Classes"}</h1>
      </div>
      <div className="grid3">
        {(teacher
          ? [["1", "Create a class", "Type a name below. You get a 6-letter join code."], ["2", "Share the code", "Students sign up, open Classes and enter the code."], ["3", "Assign topics", "Each student gets a lesson + quiz. You see scores and who needs help."]]
          : [["1", "Create or join", "Make your own class or study group, or join one with a code."], ["2", "Share the code", "Your class gets a 6-letter code like 9D445B. Friends enter it to join."], ["3", "Learn together", "The creator assigns topics; everyone gets a lesson, scores and a leaderboard."]]
        ).map(([n, t, d]) => (
          <div key={n} className="card row" style={{ alignItems: "flex-start", flexWrap: "nowrap" }}>
            <span className="mnum" style={{ width: 30, height: 30, borderRadius: 9, background: "var(--ink)", color: "#fff", display: "grid", placeItems: "center", fontWeight: 700, flex: "none" }}>{n}</span>
            <div><b>{t}</b><div className="faint">{d}</div></div>
          </div>
        ))}
      </div>
      <div className={teacher ? "" : "grid2"}>
        <CreateRoom onDone={load} />
        {!teacher && <JoinRoom onDone={load} />}
      </div>
      {rooms === null ? <Loading /> : rooms.length === 0 ? (
        <div className="panel"><Empty emoji="🏫" title={teacher ? "No classrooms yet" : "You haven't joined a class"}>{teacher ? "Create one above. Students join with the code it gives you." : "Create a class or study group above, or join one with a code."}</Empty></div>
      ) : rooms.map((r) => r.owner ? <TeacherRoomView key={r.id} r={r} reload={load} /> : (
        <StudentRoomView key={r.id} r={r} onStart={async (aid) => {
          setStarting(true);
          try { const l = await api<LessonRecord>(`/rooms/${r.id}/assignments/${aid}/start`, "POST", undefined, { timeout: AI_TIMEOUT }); nav(`/app/lesson/${l.id}`); }
          catch (e) { toast((e as Error).message, true); setStarting(false); }
        }} />
      ))}
    </div>
  );
}

function CreateRoom({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState("");
  const { toast } = useApp();
  return (
    <form className="panel row" onSubmit={async (e) => { e.preventDefault(); try { await api("/rooms", "POST", { name }); setName(""); toast("Classroom created"); onDone(); } catch (x) { toast((x as Error).message, true); } }}>
      <input className="input" style={{ flex: 1, minWidth: 200 }} value={name} onChange={(e) => setName(e.target.value)} placeholder={useApp().me?.role === "teacher" ? "Class name, e.g. Science 8B" : "New class or study group name"} required minLength={2} aria-label="Class name" />
      <button className="btn"><Plus size={18} />Create classroom</button>
    </form>
  );
}

function JoinRoom({ onDone }: { onDone: () => void }) {
  const [code, setCode] = useState("");
  const { toast } = useApp();
  return (
    <form className="panel row" onSubmit={async (e) => { e.preventDefault(); try { await api("/rooms/join", "POST", { code }); setCode(""); toast("You joined the class!"); onDone(); } catch (x) { toast((x as Error).message, true); } }}>
      <input className="input" style={{ flex: 1, minWidth: 180, letterSpacing: "0.15em", fontWeight: 700, textTransform: "uppercase" }} value={code} onChange={(e) => setCode(e.target.value)} placeholder="Class code" required minLength={4} maxLength={12} aria-label="Class code" />
      <button className="btn"><Users size={18} />Join class</button>
    </form>
  );
}

function TeacherRoomView({ r, reload }: { r: TeacherRoom; reload: () => void }) {
  const { toast } = useApp();
  const [topic, setTopic] = useState("");
  const [due, setDue] = useState(iso(addDays(new Date(), 7)));
  const [note, setNote] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="panel stack lg">
      <div className="row between">
        <div><h2>{r.name}</h2><p className="faint">{r.students.length} student{r.students.length === 1 ? "" : "s"} · {r.assignments.length} assignment{r.assignments.length === 1 ? "" : "s"}</p></div>
        <div className="row"><span className="faint">Join code</span><span className="room-code">{r.code}</span>
          <button className="icon-btn" aria-label="Copy code" onClick={() => { navigator.clipboard?.writeText(r.code); toast("Code copied"); }}><Copy size={16} /></button></div>
      </div>
      <form className="card stack" style={{ background: "var(--bg)", border: 0 }} onSubmit={async (e) => {
        e.preventDefault();
        try { await api(`/rooms/${r.id}/assignments`, "POST", { topic, due, note }); setTopic(""); setNote(""); toast("Assignment posted"); reload(); } catch (x) { toast((x as Error).message, true); }
      }}>
        <b>Assign a topic</b>
        <div className="grid3">
          <label className="field">Topic<input value={topic} onChange={(e) => setTopic(e.target.value)} required minLength={2} placeholder="Photosynthesis" /></label>
          <label className="field">Due<input type="date" value={due} onChange={(e) => setDue(e.target.value)} required /></label>
          <label className="field">Note for students <small>optional</small><input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="Focus on the Calvin cycle" /></label>
        </div>
        <div><button className="btn"><Plus size={16} />Post assignment</button></div>
      </form>

      {r.assignments.length === 0 ? <p className="faint">No assignments yet. Each student gets an interactive lesson and quiz pitched at their own level.</p> : (
        <div className="stack">
          {r.assignments.map((a) => (
            <div key={a.id} className="card stack">
              <div className="row between">
                <div><b>{a.topic}</b><div className="faint">Due {nice(a.due)}{a.note ? ` · ${a.note}` : ""}</div></div>
                <div className="row">
                  {a.average !== null && <span className={"tag " + (a.average >= 70 ? "mint" : a.average >= 50 ? "yellow" : "coral")}>Class average {a.average}%</span>}
                  <button className="link" onClick={() => setOpen(open === a.id ? null : a.id)}>{open === a.id ? "Hide" : "Details"}</button>
                  <button className="icon-btn" aria-label="Delete assignment" onClick={async () => { await api(`/rooms/${r.id}/assignments/${a.id}`, "DELETE"); reload(); }}><Trash2 size={15} /></button>
                </div>
              </div>
              <div className="row" style={{ gap: "0.75rem" }}><div style={{ flex: 1 }}><Bar value={a.done} max={Math.max(1, r.students.length)} mint /></div><span className="faint">{a.done}/{r.students.length} submitted</span></div>
              {a.struggling.length > 0 && <div className="note"><AlertTriangle size={15} style={{ verticalAlign: -2 }} /> Needs support: {a.struggling.join(", ")}</div>}
              {open === a.id && (
                r.students.length === 0 ? <p className="faint">Share the join code so students can enrol.</p> : (
                  <table className="table">
                    <thead><tr><th>Student</th><th>Status</th><th>Score</th></tr></thead>
                    <tbody>{a.status.map((s) => (
                      <tr key={s.id}><td>{s.student}</td>
                        <td>{s.state === "done" ? <span className="tag mint"><Check size={12} />Submitted</span> : s.state === "started" ? <span className="tag yellow">In progress</span> : <span className="tag grey">Not started</span>}</td>
                        <td>{s.score !== null ? `${s.score}/${s.total}` : "—"}</td></tr>
                    ))}</tbody>
                  </table>
                )
              )}
            </div>
          ))}
        </div>
      )}
      {r.students.length > 0 && (
        <div className="stack"><b>Students by XP</b>
          <div className="lb">{r.students.map((s, i) => <div key={s.id} className="lb-row"><span className="rank">{i + 1}</span><span>{s.name}</span><span className="faint">{s.xp} XP</span></div>)}</div>
        </div>
      )}
    </section>
  );
}

function StudentRoomView({ r, onStart }: { r: StudentRoom; onStart: (aid: number) => void }) {
  const nav = useNavigate();
  const pending = r.assignments.filter((a) => a.state !== "done");
  return (
    <section className="panel">
      <div className="grid2" style={{ alignItems: "start", gap: "1.5rem" }}>
        <div className="stack">
          <div><h2>{r.name}</h2><p className="faint">Teacher: {r.teacher} · {pending.length} to do</p></div>
          {r.assignments.length === 0 ? <p className="faint">No assignments yet.</p> : r.assignments.map((a) => (
            <div key={a.id} className="card row between">
              <div><b>{a.topic}</b><div className="faint">Due {nice(a.due)}{a.note ? ` · ${a.note}` : ""}</div></div>
              {a.state === "done" ? <span className="row" style={{ gap: 6 }}><span className="tag mint"><Check size={12} />{a.score}/{a.total}</span><button className="btn ghost sm" onClick={() => nav(`/app/lesson/${a.lesson_id}`)}>Review</button></span>
                : <button className="btn sm" onClick={() => a.lesson_id ? nav(`/app/lesson/${a.lesson_id}`) : onStart(a.id)}><Play size={14} />{a.state === "started" ? "Continue" : "Start"}</button>}
            </div>
          ))}
        </div>
        <div className="stack">
          <b>Class leaderboard</b>
          <div className="lb">
            {r.leaderboard.map((s, i) => (
              <div key={i} className={"lb-row" + (s.me ? " me" : "")}><span className="rank">{i === 0 ? <Crown size={18} color="#E2B800" /> : i + 1}</span><span>{s.name}{s.me ? " (you)" : ""}</span><span className="faint">{s.xp} XP</span></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
