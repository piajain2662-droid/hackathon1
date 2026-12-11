import { JournalNotes, Notifications } from "./JournalNotes";
import { Bell } from "lucide-react";
import {
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from "@tanstack/react-query";
import { MotionConfig, motion } from "framer-motion";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  HashRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  FlaskConical,
  FolderOpen,
  GitBranch,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic,
  ScanSearch,
  Settings,
  Users,
  X,
} from "lucide-react";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-600.css";
import "./style.css";
import { Article, Brand, Landing, PublicNav } from "./public";
import { api, Profile, Run, User, Work } from "./api";
import { Journey, Dashboard, Knowledge, Journal } from "./learning";
import { Materials, Planner, Classrooms } from "./workspace";

export type Action = (
  job: () => Promise<unknown>,
  message?: string,
) => Promise<void>;
function Auth({ signup }: { signup: boolean }) {
  const nav = useNavigate(),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const u = await api<User>(
        signup ? "/auth/register" : "/auth/login",
        "POST",
        Object.fromEntries(new FormData(e.currentTarget)),
      );
      nav(
        "/studio/" +
          (!u.profile.objective && u.role === "student"
            ? "onboarding"
            : "home"),
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PublicNav />
      <main className="auth panel">
        <p className="eyebrow">Your learning studio</p>
        <h1>{signup ? "Start your journey." : "Welcome back."}</h1>
        <form onSubmit={send}>
          {signup && (
            <>
              <label>
                Your name
                <input
                  name="name"
                  required
                  maxLength={100}
                  autoComplete="name"
                />
              </label>
              <label>
                Account type
                <select name="role">
                  <option value="student">Student</option>
                  <option value="teacher">Educator</option>
                </select>
              </label>
            </>
          )}
          <label>
            Email
            <input name="email" type="email" required autoComplete="username" />
          </label>
          <label>
            Password
            <input
              type="password"
              required
              name="password"
              minLength={8}
              maxLength={128}
              autoComplete={signup ? "new-password" : "current-password"}
            />
          </label>
          {signup && <small>Use at least 8 characters.</small>}
          {error && <p role="alert">{error}</p>}
          <button disabled={busy} className="btn">
            {busy ? "Please wait…" : signup ? "Create account" : "Log in"}{" "}
            <ArrowRight size={16} />
          </button>
        </form>
        <Link to={signup ? "/login" : "/register"}>
          {signup
            ? "Already registered? Log in"
            : "New to EvolvEd? Create an account"}
        </Link>
      </main>
    </>
  );
}
function ProfileForm({
  profile,
  save,
}: {
  profile: Profile;
  save: (data: FormData) => void;
}) {
  return (
    <form
      className="formgrid"
      onSubmit={(e) => {
        e.preventDefault();
        save(new FormData(e.currentTarget));
      }}
    >
      <label className="wide">
        Learning objective
        <input
          required
          name="objective"
          maxLength={100}
          defaultValue={profile.objective}
          placeholder="Explain BST deletion with confidence"
        />
      </label>
      {(
        [
          ["level", "Education level"],
          ["program", "Academic program"],
          ["semester", "Semester"],
          ["accessibility", "Accessibility preferences"],
        ] as const
      ).map(([k, label]) => (
        <label key={k}>
          {label}
          <input
            name={k}
            defaultValue={profile[k]}
            maxLength={k === "semester" ? 12 : 80}
          />
        </label>
      ))}
      <label>
        Exam date
        <input type="date" name="exam" defaultValue={profile.exam ?? ""} />
      </label>
      <label>
        Weekly study hours
        <input
          type="number"
          min="1"
          max="80"
          name="hours"
          defaultValue={profile.hours ?? 3}
          required
        />
      </label>
      <label>
        Session length (minutes)
        <input
          type="number"
          min="5"
          max="120"
          name="minutes"
          defaultValue={profile.minutes ?? 20}
          required
        />
      </label>
      <div className="wide">
        <button className="btn">
          Save learning profile <Check size={16} />
        </button>
      </div>
    </form>
  );
}
const navItems = [
  ["home", "My Workspace", LayoutDashboard],
  ["detect", "Doubt Detective", ScanSearch],
  ["lab", "Learning Lab", FlaskConical],
  ["viva", "Viva Studio", Mic],
  ["planner", "Study Planner", CalendarDays],
  ["map", "Knowledge Map", GitBranch],
  ["journal", "Progress Journal", BookOpen],
  ["materials", "Study Materials", FolderOpen],
  ["classrooms", "Classrooms", Users],
  ["notifications", "Notifications", Bell],
  ["settings", "Profile & Settings", Settings],
] as const;
function Studio() {
  const queries = useQueryClient();
  const { page = "home", rid } = useParams(),
    nav = useNavigate(),
    [w, set] = useState<Work>(),
    [error, err] = useState(""),
    [busy, wait] = useState(false),
    [msg, tell] = useState(""),
    [open, menu] = useState(false);
  async function refresh() {
    set(
      await queries.fetchQuery({
        queryKey: ["workspace"],
        queryFn: () => api<Work>("/workspace"),
        staleTime: 0,
        gcTime: 0,
        retry: false,
      }),
    );
  }
  useEffect(() => {
    refresh().catch((e) => {
      if (e.message.includes("Sign in")) nav("/login");
      else err(e.message);
    });
  }, []);
  useEffect(() => {
    menu(false);
    err("");
    tell("");
    window.scrollTo(0, 0);
  }, [page, rid]);
  const act: Action = async (job, message) => {
    if (busy) return;
    wait(true);
    err("");
    tell("");
    try {
      await job();
      await refresh();
      tell(message ?? "");
    } catch (e) {
      err((e as Error).message);
    } finally {
      wait(false);
    }
  };
  if (!w)
    return (
      <main className="article" role="status">
        {error || "Opening your workspace…"}{" "}
        {error && <button onClick={() => location.reload()}>Retry</button>}
      </main>
    );
  const student = w.user.role === "student",
    items = navItems.filter(
      ([p]) =>
        student || ["home", "classrooms", "materials", "settings"].includes(p),
    );
  const openRun = (r: Run) =>
    nav(
      "/studio/" +
        {
          diagnose: "detect",
          check: "lab",
          viva: "viva",
          followup: "viva",
          complete: "report",
        }[r.stage] +
        "/" +
        r.id,
    );
  const profile = (
    <ProfileForm
      profile={w.user.profile}
      save={(data) =>
        act(async () => {
          const v = Object.fromEntries(data);
          await api("/profile", "PUT", { ...v, exam: v.exam || null });
          nav("/studio/home");
        }, "Learning profile saved.")
      }
    />
  );
  let content: React.ReactNode;
  if (page === "onboarding")
    content = (
      <>
        <p className="eyebrow">Data Structures and Algorithms</p>
        <h1>Shape your workspace.</h1>
        <p>
          Set a learning objective. You can revisit these preferences any time.
        </p>
        {profile}
      </>
    );
  else if (page === "settings")
    content = (
      <>
        <p className="eyebrow">Your account</p>
        <h1>Profile & settings.</h1>
        <p>
          {w.user.name} · {w.user.email}
        </p>
        {student && profile}
        <section>
          <h2>Account data</h2>
          {student && (
            <p>
              <button
                className="secondary"
                onClick={() => {
                  if (
                    confirm(
                      "Reset your demonstration attempts and their generated tasks?",
                    )
                  )
                    act(
                      () => api("/demo/history", "DELETE"),
                      "Demonstration history reset.",
                    );
                }}
              >
                Reset demonstration history
              </button>
            </p>
          )}
          <Link to="/privacy">Read the privacy information</Link>
          <p>
            <button
              className="danger"
              onClick={() => {
                if (
                  confirm(
                    "Permanently delete your account, notes and study history?",
                  )
                )
                  act(async () => {
                    await api("/account", "DELETE");
                    nav("/");
                  });
              }}
            >
              Delete my account
            </button>
          </p>
        </section>
      </>
    );
  else if (page === "materials") content = <Materials {...{ w, act }} />;
  else if (page === "classrooms" || (!student && page === "home"))
    content = <Classrooms {...{ w, act }} />;
  else if (page === "home") content = <Dashboard {...{ w, openRun }} />;
  else if (page === "planner") content = <Planner {...{ w, act }} />;
  else if (page === "map") content = <Knowledge {...{ w }} />;
  else if (page === "notifications") content = <Notifications w={w} />;
  else if (page === "journal")
    content = (
      <>
        <Journal {...{ w, openRun }} />
        <JournalNotes {...{ w, act }} />
      </>
    );
  else if (["detect", "lab", "viva", "report"].includes(page))
    content = (
      <Journey key={page + "-" + rid} {...{ w, page, rid, act, openRun }} />
    );
  else
    content = (
      <>
        <h1>Page unavailable.</h1>
        <Link to="/studio/home">Open workspace</Link>
      </>
    );
  return (
    <div className="workspace">
      <aside className={"sidebar " + (open ? "shown" : "")}>
        <Brand />
        <div className="eyebrow">{student ? "Student" : "Educator"} studio</div>
        <nav>
          {items.map(([p, n, I]) => (
            <Link
              key={p}
              className={p === page ? "selected" : ""}
              to={"/studio/" + p}
            >
              <I size={18} />
              {n}
            </Link>
          ))}
        </nav>
        <button
          onClick={async () => {
            try {
              await api("/auth/logout", "POST");
              nav("/");
            } catch (e) {
              err((e as Error).message);
            }
          }}
        >
          <LogOut size={16} /> Log out
        </button>
      </aside>
      <div className="workmain">
        <div className="workbar">
          <button
            className="mobile icon"
            aria-label="Toggle studio navigation"
            onClick={() => menu(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
          <span>
            EvolvEd AI <ChevronRight size={13} /> Academic workspace
          </span>
          <b>{w.user.name}</b>
        </div>
        <motion.main
          className="workbody relative"
          initial={{ opacity: 0.8 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.16 }}
        >
          <div className="mode">
            <span className="dot" />
            {w.user.mode === "demo"
              ? "Demonstration mode · Curated activities and rule-based feedback"
              : "Live assessment · Gemini"}
          </div>
          {error && <p role="alert">{error}</p>}
          {msg && (
            <p role="status" className="notice">
              {msg}
            </p>
          )}
          <fieldset className="screen" disabled={busy} aria-busy={busy}>
            {content}
          </fieldset>
          {busy && (
            <div className="toast" role="status">
              Saving your work…
            </div>
          )}
        </motion.main>
      </div>
    </div>
  );
}
function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        {["about", "how", "educators", "help", "privacy"].map((p) => (
          <Route key={p} path={"/" + p} element={<Article page={p} />} />
        ))}
        <Route path="/login" element={<Auth key="login" signup={false} />} />
        <Route path="/register" element={<Auth key="register" signup />} />
        <Route path="/studio/:page/:rid?" element={<Studio />} />
        <Route
          path="*"
          element={
            <main className="article">
              <h1>Page unavailable.</h1>
              <Link to="/">Return home</Link>
            </main>
          }
        />
      </Routes>
    </HashRouter>
  );
}
const client = new QueryClient();
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={client}>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </QueryClientProvider>,
);
