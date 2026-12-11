import { VivaRubric } from "./VivaRubric";
import { ConceptGraph, StrategyChart } from "./Visuals";
import { Speech } from "./Speech";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight, Sprout } from "lucide-react";
import { api, dateLabel, Run, Topic, Work } from "./api";
import type { Action } from "./main";
type Open = (r: Run) => void;
const names: Record<string, string> = {
  diagnose: "Diagnostic",
  check: "Comprehension check",
  viva: "Viva question",
  followup: "Viva follow-up",
  complete: "Session report",
};
const methodName = (m: string) =>
  m === "visual" ? "Visual trace" : "Step by step";
export function Dashboard({ w, openRun }: { w: Work; openRun: Open }) {
  const current = w.runs.find((r) => r.stage !== "complete"),
    finished = w.runs.filter((r) => r.stage === "complete"),
    next = w.tasks
      .filter((t) => !t.done)
      .sort((a, b) => a.due.localeCompare(b.due))[0];
  return (
    <>
      <p className="eyebrow">My workspace</p>
      <h1>
        Welcome, <em>{w.user.name.split(" ")[0]}.</em>
      </h1>
      <p className="lead">
        {w.user.profile.objective ||
          "Choose a concept and start exploring your understanding."}
      </p>
      <div className="feature">
        <div>
          <p className="eyebrow">Recommended next action</p>
          <h2>
            {current
              ? names[current.stage]
              : next
                ? next.title
                : "Discover your starting point."}
          </h2>
          <p>
            {current
              ? "Your last answer is saved. Pick up where you left off."
              : next
                ? next.reason
                : "Begin with a short diagnostic so your first lesson addresses your reasoning."}
          </p>
          {current ? (
            <button className="btn" onClick={() => openRun(current)}>
              Resume session <ArrowRight size={16} />
            </button>
          ) : (
            <Link
              className="btn"
              to={next ? "/studio/planner" : "/studio/detect"}
            >
              {next ? "Open planner" : "Start a diagnostic"}{" "}
              <ArrowRight size={16} />
            </Link>
          )}
        </div>
        <Sprout className="largeicon" />
      </div>
      <div className="metrics">
        {[
          ["Completed sessions", finished.length],
          ["Concepts explored", new Set(w.runs.map((r) => r.topic)).size],
          ["Pending study tasks", w.tasks.filter((t) => !t.done).length],
        ].map(([l, n]) => (
          <div key={l}>
            <strong>{n}</strong>
            <span>{l}</span>
          </div>
        ))}
      </div>
      <h2>Recent learning</h2>
      <Journal w={w} openRun={openRun} compact />
    </>
  );
}
export function Journal({
  w,
  openRun,
  compact = false,
}: {
  w: Work;
  openRun: Open;
  compact?: boolean;
}) {
  return (
    <>
      {!compact && (
        <>
          <p className="eyebrow">Learning history</p>
          <h1>Progress journal.</h1>
        </>
      )}
      {!w.runs.length && (
        <p>
          Your first diagnostic and subsequent assessments will appear here.
        </p>
      )}
      {(compact ? w.runs.slice(0, 3) : w.runs).map((r) => (
        <div className="row" key={r.id}>
          <div>
            <small>
              {dateLabel(r.created)} · {methodName(r.method)}
            </small>
            <h3>{w.topics[r.topic].title}</h3>
            <span>{r.recommendation || names[r.stage]}</span>
          </div>
          <button className="secondary" onClick={() => openRun(r)}>
            {r.stage === "complete" ? "View report" : "Resume"}{" "}
            <ChevronRight size={15} />
          </button>
        </div>
      ))}
    </>
  );
}
function Diagram({ topic }: { topic: Topic }) {
  return topic === "bst" ? (
    <svg
      className="tree"
      viewBox="0 0 350 138"
      role="img"
      aria-label="Root 40 with left child 20 and right child 55. Node 55 has left child 47."
    >
      <path
        d="M175 25L92 74M175 25L255 74L202 116"
        fill="none"
        stroke="#779278"
        strokeWidth="2"
      />
      {[
        [175, 25, 40],
        [92, 74, 20],
        [255, 74, 55],
        [202, 116, 47],
      ].map(([x, y, n]) => (
        <g key={n}>
          <circle
            cx={x}
            cy={y}
            r="19"
            fill={n === 47 ? "#e1bc73" : "#f7f5ee"}
            stroke="#486047"
          />
          <text x={x} y={y + 5} textAnchor="middle">
            {n}
          </text>
        </g>
      ))}
    </svg>
  ) : (
    <div className="strip">
      {[2, 5, 9, 14, 21].map((n) => (
        <span key={n}>{n}</span>
      ))}
    </div>
  );
}
function Results({ w, r, act }: { w: Work; r: Run; act: Action }) {
  const topic = w.topics[r.topic],
    marks = r.history.filter((e) => ["viva", "followup"].includes(e.stage));
  return (
    <>
      <p className="eyebrow">VivaVerse · Session report</p>
      <h1>{topic.title}.</h1>
      <p className="lead">{r.recommendation} recommended.</p>
      <div className="feature">
        <div>
          <h2>Evidence from your viva</h2>
          <p>
            {marks.filter((e) => e.mark.result === "supported").length} of{" "}
            {marks.length} explanations matched the rubric. This estimate
            applies to this exercise.
          </p>
          <b>Rubric</b>
          <p>{topic.rubric}</p>
          {r.teacher_rubric && <p>Educator criteria · {r.teacher_rubric}</p>}
          <Link className="btn" to="/studio/planner">
            Open study planner
          </Link>
        </div>
      </div>
      <VivaRubric turns={marks} mode={r.mode} />
      <h2>Session transcript</h2>
      {r.history.map((e, i) => (
        <details className="record" key={i}>
          <summary>
            {names[e.stage]} · {e.mark.result}
          </summary>
          <h3>{e.question}</h3>
          <blockquote>{e.answer}</blockquote>
          <p>{e.mark.feedback}</p>
        </details>
      ))}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const text = new FormData(e.currentTarget).get("text");
          act(
            () => api("/runs/" + r.id + "/challenge", "POST", { text }),
            "Your correction was recorded.",
          );
        }}
      >
        <label>
          Challenge the interpretation
          <input
            name="text"
            maxLength={100}
            required
            defaultValue={r.challenge}
          />
        </label>
        <button className="secondary">Save correction</button>
      </form>
    </>
  );
}
export function Journey({
  w,
  page,
  rid,
  act,
  openRun,
}: {
  w: Work;
  page: string;
  rid?: string;
  act: Action;
  openRun: Open;
}) {
  const [topic, choose] = useState<Topic>("bst"),
    [document, doc] = useState(""),
    [method, setMethod] = useState(""),
    [answer, setAnswer] = useState(""),
    [vivaMode, setMode] = useState("assessment"),
    [practice, setPractice] = useState("");
  const stages =
    page === "detect"
      ? ["diagnose"]
      : page === "lab"
        ? ["check"]
        : ["viva", "followup"];
  const r = rid
    ? w.runs.find((x) => x.id === Number(rid))
    : w.runs.find((x) => stages.includes(x.stage));
  if (!r) {
    const lab = page === "lab",
      viva = page === "viva";
    return (
      <>
        <p className="eyebrow">
          {lab ? "StudyGenome" : viva ? "VivaVerse" : "DoubtZero"} · DSA studio
        </p>
        <h1>
          {lab ? "Learning lab." : viva ? "Viva studio." : "Doubt detective."}
        </h1>
        <p className="lead">
          {lab
            ? "Compare learning approaches using your own completed attempts."
            : viva
              ? "A short diagnostic and comprehension check prepare a viva around your reasoning."
              : "Explore a concept and uncover where your reasoning needs another look."}
        </p>
        {lab && <Comparison w={w} topic={topic} />}
        <div className="panel">
          <h2>Begin a learning session</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              act(async () =>
                openRun(
                  await api<Run>("/runs", "POST", {
                    topic,
                    document: document ? Number(document) : null,
                    viva_mode: vivaMode,
                  }),
                ),
              );
            }}
          >
            <label>
              Topic
              <select
                value={topic}
                onChange={(e) => {
                  choose(e.target.value as Topic);
                  doc("");
                }}
              >
                {Object.entries(w.topics).map(([id, t]) => (
                  <option key={id} value={id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Source material
              <select value={document} onChange={(e) => doc(e.target.value)}>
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
              Viva mode
              <select
                value={vivaMode}
                onChange={(e) => setMode(e.target.value)}
              >
                <option value="assessment">
                  Assessment · feedback at the end
                </option>
                <option value="practice">Practice · hints and retries</option>
              </select>
            </label>
            <Link to="/studio/materials">Manage materials</Link>
            <button className="btn">
              Start diagnostic <ArrowRight size={15} />
            </button>
          </form>
        </div>
      </>
    );
  }
  if (r.stage === "complete") return <Results {...{ w, r, act }} />;
  const t = w.topics[r.topic],
    chosen = method || r.method,
    lab = r.stage === "check",
    viva = ["viva", "followup"].includes(r.stage);
  return (
    <>
      <p className="eyebrow">
        {viva ? "VivaVerse" : lab ? "StudyGenome" : "DoubtZero"} · {t.title}
      </p>
      <h1>
        {lab ? "Learning lab." : viva ? "Viva studio." : "Doubt detective."}
      </h1>
      <p>
        {r.mode === "demo" ? "Curated demonstration" : "Gemini assessment"} ·{" "}
        {names[r.stage]} · turn {r.history.length + 1}
      </p>
      {lab && (
        <section className="feature lesson">
          <div>
            <p className="eyebrow">Recovery lesson · {t.concept}</p>
            <h2>{r.interpretation}</h2>
            <p>{r.lesson}</p>
            <details>
              <summary>Diagnostic evidence</summary>
              {r.history
                .filter((e) => e.stage === "diagnose")
                .map((e, i) => (
                  <blockquote key={i}>
                    {e.answer} · {e.mark.feedback}
                  </blockquote>
                ))}
            </details>
            <div className="seg">
              {["visual", "steps"].map((m) => (
                <button
                  onClick={() => setMethod(m)}
                  aria-pressed={chosen === m}
                  key={m}
                >
                  {methodName(m)}
                </button>
              ))}
            </div>
            <p>{t[chosen]}</p>
            {chosen === "visual" && <Diagram topic={r.topic} />}
            <small>
              Suggested approach: {methodName(r.method)}. Untried approaches are
              explored first. Later suggestions use delayed recall when
              available, or viva outcomes.
            </small>
          </div>
        </section>
      )}
      <form
        className="question panel"
        onSubmit={(e) => {
          e.preventDefault();
          act(async () => {
            const next = await api<Run>("/runs/" + r.id + "/answer", "POST", {
              answer,
              method: chosen,
              version: r.version,
            });
            setAnswer("");
            setPractice("");
            openRun(next);
          });
        }}
      >
        <p className="eyebrow">{names[r.stage]}</p>
        <h2>{r.question}</h2>
        {viva && (
          <Speech
            question={r.question}
            append={(x) =>
              setAnswer((a) => (a + " " + x).trim().slice(0, 1500))
            }
          />
        )}
        {viva && r.viva_mode === "practice" && (
          <details>
            <summary>Show practice hint</summary>
            <p>{t.rubric}</p>
          </details>
        )}
        <label>
          Your reasoning
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            maxLength={1500}
            required
            placeholder="Explain how you reached your answer…"
          />
        </label>
        {viva && r.viva_mode === "practice" && (
          <>
            <button
              type="button"
              className="secondary"
              disabled={!answer.trim()}
              onClick={() =>
                act(async () => {
                  const result = await api<{ feedback: string }>(
                    "/runs/" + r.id + "/practice",
                    "POST",
                    { answer, version: r.version, method: chosen },
                  );
                  setPractice(result.feedback);
                })
              }
            >
              Check before submitting
            </button>
            {practice && <p className="notice">{practice}</p>}
          </>
        )}
        <button className="btn" disabled={!answer.trim()}>
          {r.stage === "followup" ? "Finish assessment" : "Submit response"}{" "}
          <ArrowRight size={16} />
        </button>
      </form>
      {r.source.name && !viva && (
        <details className="record">
          <summary>Source · {r.source.name}</summary>
          <p>{r.source.passage}</p>
        </details>
      )}
      {lab && <Comparison w={w} topic={r.topic} />}
    </>
  );
}
function Comparison({ w, topic = "bst" }: { w: Work; topic?: Topic }) {
  return (
    <section>
      <h2>Strategy comparison</h2>
      <StrategyChart
        runs={w.runs.filter((r) => r.topic === topic && r.stage === "complete")}
      />
      <p>
        {w.topics[topic].title} · Completed sessions reaching spaced revision.
      </p>
      {["visual", "steps"].map((m) => {
        const sessions = w.runs.filter(
          (r) => r.topic === topic && r.method === m && r.stage === "complete",
        );
        const delayed = sessions.filter((r) => r.retention);
        return (
          <div className="row" key={m}>
            <b>{methodName(m)}</b>
            <span>
              {sessions.length
                ? sessions.filter((r) => r.recommendation === "Spaced revision")
                    .length +
                  " / " +
                  sessions.length +
                  " sessions"
                : "No completed trials"}
              {delayed.length > 0 &&
                " · Delayed recall " +
                  delayed.filter(
                    (r) => r.retention?.mark.result === "supported",
                  ).length +
                  "/" +
                  delayed.length}
            </span>
          </div>
        );
      })}
      <small>
        Small samples provide limited evidence. Both topic and question
        difficulty affect these estimates.
      </small>
    </section>
  );
}
export function Knowledge({ w }: { w: Work }) {
  const [topic, set] = useState<Topic>("bst"),
    [node, select] = useState(2);
  const t = w.topics[topic],
    r = w.runs.find((r) => r.topic === topic && r.stage === "complete"),
    nodes =
      topic === "bst"
        ? ["Ordered keys", "Inorder successor", t.concept]
        : ["Ordered keys", "Interval halving", t.concept];
  return (
    <>
      <p className="eyebrow">Concept dependencies</p>
      <h1>Knowledge map.</h1>
      <label>
        Topic
        <select value={topic} onChange={(e) => set(e.target.value as Topic)}>
          {Object.entries(w.topics).map(([k, t]) => (
            <option key={k} value={k}>
              {t.title}
            </option>
          ))}
        </select>
      </label>
      <ConceptGraph labels={nodes} selected={node} select={select} />
      <label>
        Selected concept
        <select value={node} onChange={(e) => select(Number(e.target.value))}>
          {nodes.map((n, i) => (
            <option key={n} value={i}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <h2>{nodes[node]}</h2>
      <p>
        {node < 2
          ? "Prerequisite · Not separately assessed."
          : r
            ? r.retention
              ? (r.retention.mark.result === "supported"
                  ? "Demonstrated understanding"
                  : "Needs attention") + " · Based on delayed recall."
              : (r.recommendation === "Spaced revision"
                  ? "Demonstrated understanding"
                  : "Needs attention") +
                " · Based on the latest completed viva."
            : "Not assessed. Complete a viva to update this concept."}
      </p>
      <Link
        className="secondary"
        to={r && node === 2 ? "/studio/report/" + r.id : "/studio/detect"}
      >
        {r && node === 2 ? "Review evidence" : "Open Doubt Detective"}{" "}
        <ChevronRight size={15} />
      </Link>
    </>
  );
}
