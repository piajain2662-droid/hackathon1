import { useState } from "react";
import { api, Task, Work } from "./api";
import type { Action } from "./main";
export function Recall({ w, task, act }: { w: Work; task: Task; act: Action }) {
  const run = w.runs.find((r) => r.id === task.attempt);
  if (!run) return null;
  if (run.retention)
    return (
      <p className="notice">
        Delayed recall · {run.retention.mark.result}.{" "}
        {run.retention.mark.feedback}
      </p>
    );
  const unlock = new Date(
    new Date(run.completed_at ?? run.created).getTime() + 86400000,
  );
  if (Date.now() < unlock.getTime())
    return <small>Delayed recall opens {unlock.toLocaleString()}.</small>;
  return (
    <details className="record">
      <summary>Take delayed recall check</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const answer = new FormData(e.currentTarget).get("answer");
          act(
            () => api("/tasks/" + task.id + "/recall", "POST", { answer }),
            "Retention check recorded.",
          );
        }}
      >
        <label>
          {w.topics[run.topic].viva}
          <textarea name="answer" required maxLength={1500} />
        </label>
        <button className="secondary">Check recall</button>
      </form>
    </details>
  );
}
export function Calendar({ tasks }: { tasks: Task[] }) {
  const [view, set] = useState("Week"),
    [anchor, move] = useState(new Date());
  const start = new Date(anchor);
  start.setHours(12, 0, 0, 0);
  if (view === "Month") start.setDate(1);
  if (view !== "Day")
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const count =
    view === "Month"
      ? Math.ceil(
          (((new Date(anchor.getFullYear(), anchor.getMonth(), 1).getDay() +
            6) %
            7) +
            new Date(
              anchor.getFullYear(),
              anchor.getMonth() + 1,
              0,
            ).getDate()) /
            7,
        ) * 7
      : view === "Week"
        ? 7
        : 1;
  function shift(dir: number) {
    const next = new Date(anchor);
    if (view === "Month") {
      next.setDate(1);
      next.setMonth(next.getMonth() + dir);
    } else next.setDate(next.getDate() + dir * count);
    move(next);
  }
  return (
    <section>
      <div className="toolbar">
        <div className="seg">
          {["Day", "Week", "Month"].map((v) => (
            <button key={v} aria-pressed={view === v} onClick={() => set(v)}>
              {v}
            </button>
          ))}
        </div>
        <div className="actions">
          <button
            className="secondary"
            onClick={() => shift(-1)}
            aria-label="Previous period"
          >
            ‹
          </button>
          <b>
            {anchor.toLocaleDateString(undefined, {
              month: "short",
              year: "numeric",
            })}
          </b>
          <button
            className="secondary"
            onClick={() => shift(1)}
            aria-label="Next period"
          >
            ›
          </button>
        </div>
      </div>
      <div className="calendarWrap">
        <div className={"calendar " + (view === "Day" ? "one" : "")}>
          {Array.from({ length: count }, (_, i) => {
            const d = new Date(start);
            d.setDate(d.getDate() + i);
            const key = [
              d.getFullYear(),
              String(d.getMonth() + 1).padStart(2, "0"),
              String(d.getDate()).padStart(2, "0"),
            ].join("-");
            return (
              <div key={key}>
                <small>
                  {d.toLocaleDateString(undefined, { weekday: "short" })}
                </small>
                <b>{d.getDate()}</b>
                {tasks
                  .filter((t) => t.due === key)
                  .map((t) => (
                    <p key={t.id}>{t.title}</p>
                  ))}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
