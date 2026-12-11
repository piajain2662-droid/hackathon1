import { Link } from "react-router-dom";
import { api, Work, dateLabel, localDate } from "./api";
import type { Action } from "./main";
export function JournalNotes({ w, act }: { w: Work; act: Action }) {
  return (
    <section>
      <h2>Personal reflections</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget,
            answer = new FormData(form).get("answer");
          act(async () => {
            await api("/reflections", "POST", { answer });
            form.reset();
          }, "Reflection saved.");
        }}
      >
        <label>
          What changed in your reasoning?
          <textarea name="answer" maxLength={1500} required />
        </label>
        <button className="secondary">Save reflection</button>
      </form>
      {w.reflections?.map((n) => (
        <div className="record" key={n.id}>
          <small>{dateLabel(n.created)}</small>
          <p>{n.text}</p>
        </div>
      ))}
    </section>
  );
}
export function Notifications({ w }: { w: Work }) {
  const tasks = w.tasks.filter((t) => !t.done && t.due <= localDate()),
    assigned = w.classes.flatMap((c) => c.assignments);
  return (
    <>
      <p className="eyebrow">Learning reminders</p>
      <h1>Notifications.</h1>
      {tasks.map((t) => (
        <div className="row" key={t.id}>
          <div>
            <small>Due {dateLabel(t.due)}</small>
            <h3>{t.title}</h3>
          </div>
          <Link to="/studio/planner">Open planner</Link>
        </div>
      ))}
      {assigned.map((a) => (
        <div className="row" key={a.id}>
          <div>
            <small>Class assessment · Due {dateLabel(a.due)}</small>
            <h3>{a.objective}</h3>
          </div>
          <Link to="/studio/classrooms">View assignment</Link>
        </div>
      ))}
      {!tasks.length && !assigned.length && (
        <p className="panel">
          You're up to date. Due study sessions and classroom assessments appear
          here.
        </p>
      )}
    </>
  );
}
