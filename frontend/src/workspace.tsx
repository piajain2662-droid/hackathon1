import { Assessments } from "./Assignments";
import { Calendar, Recall } from "./Recall";
import { useState } from "react";
import { Plus, Users } from "lucide-react";
import { api, dateLabel, localDate, Task, Work } from "./api";
import type { Action } from "./main";
type Props = { w: Work; act: Action };
export function Materials({ w, act }: Props) {
  const [preview, set] = useState(""),
    [q, query] = useState("");
  return (
    <>
      <p className="eyebrow">Source library</p>
      <h1>Study materials.</h1>
      <p className="lead">
        Bring your notes into the learning cycle. Select a source when you begin
        a diagnostic.
      </p>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget,
            data = new FormData(form);
          act(async () => {
            await api("/documents", "POST", data);
            form.reset();
          }, "Material indexed and ready to use.");
        }}
      >
        <h2>Upload material</h2>
        <label>
          Topic
          <select name="topic">
            {Object.entries(w.topics).map(([k, t]) => (
              <option key={k} value={k}>
                {t.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          File
          <input
            type="file"
            name="file"
            required
            accept=".md,.txt,.pdf,.py,.cpp,.js,.java,.c"
          />
        </label>
        <small>PDF, Markdown, text or source code · Maximum 2 MB</small>
        <button className="btn">
          Upload and index <Plus size={15} />
        </button>
      </form>
      <h2>Your library</h2>
      <label>
        Search passages
        <input
          value={q}
          onChange={(e) => query(e.target.value)}
          placeholder="e.g. inorder successor"
        />
      </label>
      {w.documents.length === 0 && <p>Uploaded materials will appear here.</p>}
      {w.documents.map((d) => (
        <div className="row" key={d.id}>
          <div>
            <small>{w.topics[d.topic].title}</small>
            <h3>{d.name}</h3>
          </div>
          <div className="actions">
            <button
              className="secondary"
              onClick={() =>
                act(async () => {
                  const p = await api<{ name: string; passage: string }>(
                    "/documents/" + d.id + "?q=" + encodeURIComponent(q),
                  );
                  set(p.name + "\n\n" + p.passage);
                })
              }
            >
              {q ? "Search" : "Preview"}
            </button>
            <button
              className="danger"
              onClick={() => {
                if (confirm("Delete this source from your library?"))
                  act(async () => {
                    await api("/documents/" + d.id, "DELETE");
                    set("");
                  });
              }}
            >
              Delete
            </button>
          </div>
        </div>
      ))}
      {preview && <pre className="panel excerpt">{preview}</pre>}
    </>
  );
}
function TaskRow({ task, act, w }: { task: Task; act: Action; w: Work }) {
  const [editing, set] = useState(false);
  return (
    <div className="row">
      <div>
        <small>
          {dateLabel(task.due)} · {task.minutes} min ·{" "}
          {task.done ? "Completed" : "Scheduled"}
        </small>
        <h3>{task.title}</h3>
        <p>{task.reason}</p>
        <Recall w={w} task={task} act={act} />
        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const v = Object.fromEntries(new FormData(e.currentTarget));
              act(async () => {
                await api("/tasks/" + task.id, "PUT", {
                  ...v,
                  done: !!task.done,
                });
                set(false);
              });
            }}
          >
            <label>
              Title
              <input
                name="title"
                defaultValue={task.title}
                maxLength={100}
                required
              />
            </label>
            <label>
              Study date
              <input type="date" name="due" defaultValue={task.due} required />
            </label>
            <button className="secondary">Save changes</button>
          </form>
        )}
      </div>
      <div className="actions">
        <button className="secondary" onClick={() => set(!editing)}>
          {editing ? "Cancel" : "Edit"}
        </button>
        <button
          className="secondary"
          onClick={() =>
            act(() =>
              api("/tasks/" + task.id, "PUT", { ...task, done: !task.done }),
            )
          }
        >
          {task.done ? "Reopen" : "Complete"}
        </button>
      </div>
    </div>
  );
}
export function Planner({ w, act }: Props) {
  const [filter, set] = useState("All"),
    [add, show] = useState(false);
  const tasks = w.tasks
    .filter(
      (t) => filter === "All" || (filter === "Completed" ? t.done : !t.done),
    )
    .sort((a, b) => a.due.localeCompare(b.due));
  return (
    <>
      <p className="eyebrow">Adaptive study planner</p>
      <h1>Your study plan.</h1>
      <p className="lead">
        Recovery and revision sessions follow your latest assessment evidence.
      </p>
      {w.user.profile.exam && (
        <p className="notice">
          Exam · {dateLabel(w.user.profile.exam)} ·{" "}
          {Math.ceil(
            (Date.parse(w.user.profile.exam) - Date.parse(localDate())) /
              86400000,
          )}{" "}
          days from today
        </p>
      )}
      <Calendar tasks={w.tasks} />
      <div className="toolbar">
        <div className="seg">
          {["All", "Upcoming", "Completed"].map((f) => (
            <button key={f} aria-pressed={filter === f} onClick={() => set(f)}>
              {f}
            </button>
          ))}
        </div>
        <button className="btn" onClick={() => show(!add)}>
          {add ? "Cancel" : "Add session"} <Plus size={16} />
        </button>
      </div>
      {add && (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.currentTarget));
            act(async () => {
              await api("/tasks", "POST", data);
              show(false);
            }, "Study session added.");
          }}
        >
          <label>
            Session title
            <input name="title" maxLength={100} required />
          </label>
          <label>
            Study date
            <input name="due" type="date" defaultValue={localDate()} required />
          </label>
          <button className="btn">Save session</button>
        </form>
      )}
      {tasks.length ? (
        tasks.map((t) => <TaskRow w={w} key={t.id} task={t} act={act} />)
      ) : (
        <p className="panel">
          No sessions in this view. Add your own or complete a viva to receive a
          recommendation.
        </p>
      )}
    </>
  );
}
export function Classrooms({ w, act }: Props) {
  const teacher = w.user.role === "teacher";
  return (
    <>
      <p className="eyebrow">
        {teacher ? "Educator workspace" : "Shared learning"}
      </p>
      <h1>{teacher ? "Classroom insights." : "Your classrooms."}</h1>
      <p className="lead">
        {teacher
          ? "Review the learning outcomes your students have chosen to share."
          : "Join a classroom to share your completed assessment summaries with its educator."}
      </p>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget,
            text = new FormData(form).get("value");
          act(
            async () => {
              await api(teacher ? "/classrooms" : "/classrooms/join", "POST", {
                text,
              });
              form.reset();
            },
            teacher ? "Classroom created." : "Classroom joined.",
          );
        }}
      >
        <label>
          {teacher ? "Classroom name" : "Classroom code"}
          <input name="value" required maxLength={100} />
        </label>
        {!teacher && (
          <label className="check">
            <input type="checkbox" required />
            Share my name, completed topic, strategy and assessment outcome with
            this educator.
          </label>
        )}
        <button className="btn">
          {teacher ? "Create classroom" : "Join classroom"} <Users size={16} />
        </button>
      </form>
      {w.classes.map((c) => (
        <section className="room" key={c.id}>
          <h2>{c.name}</h2>
          {teacher ? (
            <>
              <p>
                Invitation code <b className="code">{c.code}</b> · {c.enrolled}{" "}
                enrolled
              </p>
              <h3>Teaching recommendation</h3>
              <p>
                {c.reports?.some((r) => r.outcome === "Recovery practice")
                  ? "Revisit " +
                    Array.from(
                      new Set(
                        c.reports
                          .filter((r) => r.outcome === "Recovery practice")
                          .map((r) => w.topics[r.topic].concept),
                      ),
                    ).join(", ") +
                    " with a worked example."
                  : c.reports?.length
                    ? "Use a new example for spaced revision."
                    : "Recommendations appear after a member completes a viva."}
              </p>
              {c.reports?.map((r, i) => (
                <div key={i} className="row">
                  <div>
                    <small>{dateLabel(r.created)}</small>
                    <h3>{r.student}</h3>
                    {w.topics[r.topic].title}
                  </div>
                  <span>{r.outcome}</span>
                </div>
              ))}
            </>
          ) : (
            <button
              className="secondary"
              onClick={() => {
                if (
                  confirm(
                    "Leave this classroom and revoke access to your outcomes?",
                  )
                )
                  act(() =>
                    api("/classrooms/" + c.id + "/membership", "DELETE"),
                  );
              }}
            >
              Leave classroom
            </button>
          )}
          <Assessments room={c} w={w} act={act} />
        </section>
      ))}
    </>
  );
}
