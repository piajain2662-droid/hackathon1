import {
  dimensionNames,
  judgmentLabels,
  type Entry,
  type Dimension,
} from "./api";

export function VivaRubric({ turns, mode }: { turns: Entry[]; mode: string }) {
  return (
    <section aria-label="Viva rubric">
      <h2>Assessment breakdown</h2>
      <p>
        {mode === "demo"
          ? "These provisional findings use the demonstration phrase rubric."
          : "These provisional findings use the evaluator’s criteria and verified quotations."}
      </p>
      {Object.entries(dimensionNames).map(([key, label]) => {
        const findings = turns.flatMap((turn, i) =>
          (turn.mark.observations ?? [])
            .filter((item) => item.dimension === key)
            .map((item) => ({ item, turn: i + 1 })),
        );
        if (!findings.length)
          return (
            <div className="record" key={key}>
              <strong>{label}</strong> · Unassessed
            </div>
          );
        const results = new Set(findings.map((f) => f.item.result));
        return (
          <details className="record" key={key}>
            <summary>
              {label} ·{" "}
              {results.size === 1
                ? judgmentLabels[findings[0].item.result]
                : judgmentLabels.mixed}
            </summary>
            {findings.map(({ item, turn }) => (
              <div key={turn}>
                <small>
                  Viva turn {turn} · {judgmentLabels[item.result]}
                </small>
                <p>{item.criterion}</p>
                <blockquote>{item.evidence}</blockquote>
              </div>
            ))}
          </details>
        );
      })}
    </section>
  );
}

export function ClassroomRubric({
  rubric,
}: {
  rubric?: Record<Dimension, keyof typeof judgmentLabels>;
}) {
  if (!rubric) return null;
  return (
    <details className="record">
      <summary>Assessment breakdown</summary>
      {Object.entries(rubric).map(([key, value]) => (
        <p key={key}>
          {dimensionNames[key as Dimension]} · {judgmentLabels[value]}
        </p>
      ))}
    </details>
  );
}
