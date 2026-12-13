export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.status = status; }
}

export async function api<T = any>(path: string, method = "GET", body?: unknown, opts: { timeout?: number; signal?: AbortSignal } = {}): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort("timeout"), opts.timeout ?? 30000);
  opts.signal?.addEventListener("abort", () => ctrl.abort("cancel"));
  let res: Response;
  try {
    res = await fetch("/api" + path, {
      method,
      credentials: "same-origin",
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
  } catch {
    clearTimeout(timer);
    if (ctrl.signal.reason === "cancel") throw new ApiError("Cancelled.", 0);
    if (ctrl.signal.reason === "timeout") throw new ApiError("This is taking too long. Check your connection and try again.", 0);
    throw new ApiError("Can't reach EvolvEd. Is START.bat still running?", 0);
  }
  clearTimeout(timer);
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!res.ok) {
    let msg = "Something went wrong. Try again.";
    if (data?.detail) msg = typeof data.detail === "string" ? data.detail : (data.detail[0]?.msg ?? msg);
    if (res.status === 401) msg = data?.detail ?? "Sign in to continue.";
    throw new ApiError(msg, res.status);
  }
  return data as T;
}

export type AgeGroup = "child" | "teen" | "adult";
export type Settings = {
  level: string; age_group: AgeGroup; language: "English" | "Hindi" | "Telugu"; program: string;
  interests: string[]; daily_minutes: number; study_days: number[]; daily_goal_xp: number; onboarded: boolean;
};
export type Me = { id: number; name: string; email: string; role: "student" | "teacher"; avatar?: string | null; settings: Settings; ai: { mode: "live" | "demo"; provider: string } };
export type Badge = { key: string; name: string; earned: boolean; hint: string };
export type Stats = {
  xp: number; level: number; level_xp: number; level_span: number; streak: number; today_xp: number; goal_xp: number;
  lessons: number; accuracy: number | null; chapters: number; badges: Badge[]; heatmap: { day: string; xp: number }[];
};

export type QKind = "mcq" | "true_false" | "fill_blank" | "order";
export type Question = { kind: QKind; prompt: string; choices: string[]; hint?: string };
export type DNode = { id: string; label: string; detail: string };
export type Diagram = { title: string; kind: "flow" | "cycle" | "hierarchy" | "compare"; nodes: DNode[]; edges: { source: string; target: string; label: string }[] };
export type MindMap = { center: string; branches: { label: string; children: string[] }[] };
export type Visual = { kind: "icons" | "compare" | "steps" | "stat" | "timeline" | "myth" | "cycle" | "bars"; items: { icon: string; label: string; text: string }[] };
export type QuickCheck = { prompt: string; options: string[]; answer: string; why: string };
export type Section = { heading: string; body: string; highlight: string; points: string[]; visual?: Visual | null; check?: QuickCheck | null };
export type LessonData = {
  title: string; emoji: string; hook: string;
  sections: Section[];
  analogy: string; example: { title: string; steps: string[] };
  diagram: Diagram; mindmap: MindMap; flashcards: { front: string; back: string }[];
  quiz: Question[]; next_topics: string[]; fun_fact: string; notes?: string;
};
export type Check = { correct: boolean; response: string | string[]; hinted: boolean; correct_answer: string | string[]; explanation: string };
export type LessonRecord = {
  id: number; goal: string; title: string; emoji: string; source: "ai" | "demo"; course: number | null; chapter: number | null;
  assignment: number | null; best: number | null; total: number | null; attempts: number; created: string;
  lesson: LessonData; checks: Record<string, Check>;
};
export type FinishResult = {
  score: number; total: number; xp: number; missed: string[];
  recommendation: { kind: "advance" | "practice" | "simplify"; message: string; next_topics: string[] };
  plan: { kind: string; message: string } | null; stats: Stats; skipped?: boolean;
};

export type PlanEvent = { at: string; kind: string; moved: number; finish_before: string | null; finish_after: string | null; over: boolean; message: string; course?: string };
export type Chapter = { title: string; objective: string; concepts: string[]; minutes: number; module: number; completed: boolean; attempts: number; best: number | null; lesson_id: number | null; scheduled?: string | null };
export type CoursePlan = { start: string; target_end: string; days: number; daily_minutes: number; study_days: number[]; projected_end: string | null; over: boolean };
export type Course = {
  id: number; title: string; summary: string; level: string; emoji: string; outcomes: string[]; modules: string[];
  chapters: Chapter[]; plan: CoursePlan; events: PlanEvent[]; source: "ai" | "demo"; completed?: boolean;
};
export type Session = { id: number; title: string; reason: string | null; due: string; done: boolean; minutes: number; course: number | null; chapter: number | null; kind: string; missed: number; course_title: string | null };
export type Plan = {
  today: string; sessions: Session[]; new_events: PlanEvent[]; settings: Settings;
  courses: { id: number; title: string; emoji: string; plan: CoursePlan; events: PlanEvent[]; done: number; chapters: number }[];
};

const DAY = 86400000;
export function parseDay(s: string) { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }
export function iso(d: Date) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
export function addDays(d: Date, n: number) { return new Date(d.getTime() + n * DAY); }
export function nice(s: string | null | undefined, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) {
  if (!s) return "—";
  return parseDay(s).toLocaleDateString(undefined, opts);
}
export function relDay(s: string, today: string) {
  const diff = Math.round((parseDay(s).getTime() - parseDay(today).getTime()) / DAY);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return nice(s);
}
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const COURSE_COLORS = ["#2f7d5b", "#c2410c", "#0f766e", "#a16207", "#be123c", "#475569"];

/** Long AI requests: lessons and courses. The server gives up per provider after ~45 s and may fall back once. */
export const AI_TIMEOUT = 110000;
