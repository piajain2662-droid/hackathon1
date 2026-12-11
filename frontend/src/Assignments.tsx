import { useState } from "react";
import { ClassroomRubric } from "./VivaRubric";
import { useNavigate } from "react-router-dom";
import { Download } from "lucide-react";
import { api, Room, Run, Work, localDate, dateLabel } from "./api";
import type { Action } from "./main";
export function Assessments({
  room,
  w,
  act,
}: {
  room: Room;
  w: Work;
  act: Action;
}) {
  const nav = useNavigate(),
    [topic, choose] = useState("bst"),
    teacher = w.user.role === "teacher";
  function download() {
    const url = URL.createObjectURL(
      new Blob(
        [
          JSON.stringify(
            { classroom: room.name, reports: room.reports },
            null,
            2,
          ),
        ],
        { type: "application/json" },
      ),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "assessment-report.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <section>
      <h3>Class assessments</h3>
      {teacher && (
        <details className="record">
          <summary>Assign an assessment</summary>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget,
                b = Object.fromEntries(new FormData(form));
              act(async () => {
                await api("/classrooms/" + room.id + "/assignments", "POST", {
                  ...b,
                  document: b.document ? Number(b.document) : null,
                });
                form.reset();
              }, "Assessment assigned.");
            }}
          >
            <label>
              Learning objective
              <input required maxLength={100} name="objective" />
            </label>
            <label>
              Assessment topic
              <select
                name="topic"
                value={topic}
                onChange={(e) => choose(e.target.value)}
              >
                {Object.entries(w.topics).map(([k, t]) => (
                  <option key={k} value={k}>
                    {t.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Shared reference material
              <select key={topic} name="document">
                <option value="">Curated topic guide</option>
                {w.documents
                  .filter((d) => d.topic === topic)
                  .map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Teacher criteria
              <textarea required name="rubric" maxLength={500} />
            </label>
            <label>
              Due date
              <input
                name="due"
                type="date"
                required
                defaultValue={localDate()}
              />
            </label>
            <button className="btn">Assign to classroom</button>
          </form>
        </details>
      )}
      {!room.assignments.length && <p>No assigned assessments.</p>}
      {room.assignments.map((a) => (
        <div className="record" key={a.id}>
          <small>
            Due {dateLabel(a.due)} · {w.topics[a.topic].title}
          </small>
          <h3>{a.objective}</h3>
          <p>{a.rubric}</p>
          {!teacher && (
            <button
              className="secondary"
              onClick={() =>
                act(async () => {
                  const r = await api<Run>("/runs", "POST", {
                    topic: a.topic,
                    assignment: a.id,
                  });
                  nav("/studio/detect/" + r.id);
                })
              }
            >
              Start assigned assessment
            </button>
          )}
        </div>
      ))}
      {teacher && !!room.reports?.length && (
        <>
          <button className="secondary" onClick={download}>
            <Download size={16} /> Export reports
          </button>
          <details className="record">
            <summary>Review assessment decisions</summary>
            {room.reports.map((r) => (
              <form
                key={r.id}
                className="record"
                onSubmit={(e) => {
                  e.preventDefault();
                  const b = Object.fromEntries(new FormData(e.currentTarget));
                  act(
                    () =>
                      api(
                        "/classrooms/" + room.id + "/reviews/" + r.id,
                        "PUT",
                        b,
                      ),
                    "Educator review saved.",
                  );
                }}
              >
                <h3>
                  {r.student} · {w.topics[r.topic].title}
                </h3>
                <p>Provisional recommendation · {r.outcome}</p>
                <ClassroomRubric rubric={r.rubric} />
                <label>
                  Educator decision
                  <select name="decision" defaultValue={r.review?.decision}>
                    <option>Approved</option>
                    <option>Reassessment requested</option>
                  </select>
                </label>
                <label>
                  Feedback for student
                  <input
                    required
                    maxLength={100}
                    name="feedback"
                    defaultValue={r.review?.feedback}
                  />
                </label>
                <button className="secondary">Save review</button>
              </form>
            ))}
          </details>
        </>
      )}
      {room.feedback?.map((f, i) => (
        <p className="notice" key={i}>
          {w.topics[f.topic].title} · {f.decision} · {f.feedback}
        </p>
      ))}
    </section>
  );
}
