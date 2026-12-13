import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { api } from "../api";
import { useApp } from "../app";
import { Logo } from "../ui";

export function Auth({ mode }: { mode: "login" | "signup" }) {
  const nav = useNavigate();
  const { refresh } = useApp();
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError("");
    const f = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const u = await api<{ role: string; profile: any }>(signup ? "/auth/register" : "/auth/login", "POST", signup ? { ...f, role } : f);
      await refresh();
      if (u.role === "teacher") nav("/app/classes");
      else nav(u.profile?.onboarded ? "/app" : "/welcome");
    } catch (err) { setError((err as Error).message); }
    setBusy(false);
  }
  return (
    <div className="auth-wrap">
      <div className="auth-form">
        <form onSubmit={submit}>
          <Link to="/" className="logo" style={{ marginBottom: 8 }}><Logo />EvolvEd</Link>
          <h1>{signup ? "Create your account" : "Log in"}</h1>
          {signup && (
            <>
              <div className="seg" role="group" aria-label="Account type">
                <button type="button" aria-pressed={role === "student"} onClick={() => setRole("student")}><b>🎒 I'm learning</b><span>Lessons, courses and a planner</span></button>
                <button type="button" aria-pressed={role === "teacher"} onClick={() => setRole("teacher")}><b>🧑‍🏫 I teach</b><span>Classes, assignments and progress</span></button>
              </div>
              <label className="field">Your name<input name="name" required maxLength={100} autoComplete="name" /></label>
            </>
          )}
          <label className="field">Email<input name="email" type="email" required autoComplete="username" /></label>
          <label className="field">Password<input name="password" type="password" required minLength={8} maxLength={128} autoComplete={signup ? "new-password" : "current-password"} />{signup && <small>At least 8 characters.</small>}</label>
          {error && <p className="alert" role="alert">{error}</p>}
          <button className="btn big" disabled={busy}>{busy ? "Please wait…" : signup ? "Create account" : "Log in"}<ArrowRight size={18} /></button>
          <button type="button" className="btn ghost" onClick={async () => { await api("/auth/demo", "POST"); await refresh(); nav("/app"); }}>Try the demo account instead</button>
          <p className="muted">{signup ? <>Already have an account? <Link to="/login">Log in</Link></> : <>New here? <Link to="/signup">Create an account</Link></>}</p>
        </form>
      </div>
    </div>
  );
}
