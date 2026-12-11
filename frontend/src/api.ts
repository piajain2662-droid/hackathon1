export type Topic = "bst" | "search";
export type Profile = {
  objective?: string;
  program?: string;
  level?: string;
  semester?: string;
  exam?: string;
  minutes?: number;
  hours?: number;
  accessibility?: string;
};
export type User = {
  id: number;
  name: string;
  role: "teacher" | "student";
  email: string;
  mode: string;
  profile: Profile;
};
export const dimensionNames = {
  accuracy: "Conceptual accuracy",
  depth: "Depth of understanding",
  reasoning: "Reasoning",
  application: "Practical application",
  completeness: "Completeness of explanation",
} as const;
export type Dimension = keyof typeof dimensionNames;
export type Finding = {
  dimension: Dimension;
  criterion: string;
  evidence: string;
  result: "supported" | "review" | "uncertain";
};
export const judgmentLabels = {
  supported: "Supported",
  review: "Needs review",
  uncertain: "Insufficient evidence",
  mixed: "Mixed evidence",
  unassessed: "Unassessed",
} as const;
export type Entry = {
  stage: string;
  question: string;
  answer: string;
  method: string;
  mark: {
    result: string;
    feedback: string;
    evidence: string;
    observations?: Finding[];
  };
};
export type Run = {
  id: number;
  topic: Topic;
  stage: string;
  version: number;
  question: string;
  method: string;
  mode: string;
  history: Entry[];
  created: string;
  source: { name?: string; passage?: string };
  viva_mode?: string;
  teacher_rubric?: string;
  retention?: { mark: { result: string; feedback: string } };
  completed_at?: string;
  lesson?: string;
  interpretation?: string;
  challenge?: string;
  recommendation?: string;
};
export type Task = {
  id: number;
  title: string;
  due: string;
  done: number;
  attempt?: number;
  minutes: number;
  reason: string;
};
export type Room = {
  id: number;
  name: string;
  code?: string;
  enrolled?: number;
  assignments: {
    id: number;
    topic: Topic;
    objective: string;
    rubric: string;
    due: string;
  }[];
  feedback?: { decision: string; feedback: string; topic: Topic }[];
  reports?: {
    id: number;
    review?: { decision: string; feedback: string };
    student: string;
    topic: Topic;
    outcome: string;
    rubric?: Record<Dimension, keyof typeof judgmentLabels>;
    method: string;
    created: string;
  }[];
};
export type Work = {
  user: User;
  reflections?: { id: number; text: string; created: string }[];
  topics: Record<Topic, Record<string, string>>;
  documents: { id: number; name: string; topic: Topic }[];
  tasks: Task[];
  runs: Run[];
  classes: Room[];
};
export async function api<T = unknown>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const multipart = body instanceof FormData;
  const res = await fetch("/api" + path, {
    method,
    credentials: "same-origin",
    headers:
      body && !multipart ? { "Content-Type": "application/json" } : undefined,
    body: body ? (multipart ? body : JSON.stringify(body)) : undefined,
  });
  const data = await res.json().catch(() => ({
    detail: "The server is unavailable. Check your connection and retry.",
  }));
  if (!res.ok)
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Check the form fields and retry.",
    );
  return data;
}
export const dateLabel = (iso: string) =>
  new Date(iso.slice(0, 10) + "T12:00:00").toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
export function localDate() {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
