import { NavLink, useLocation, useNavigate, useOutlet } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, GraduationCap, Layers, BookOpenCheck, CalendarDays, Flame, Home, LogOut, Star, Users, UserRound } from "lucide-react";
import { api } from "./api";
import { useApp } from "./app";
import { Avatar, Logo, ThemeToggle } from "./ui";

const NAV_COLORS: [string, string][] = [["#5b5bf7", "rgba(91,91,247,.12)"], ["#8b5cf6", "rgba(139,92,246,.13)"], ["#0ea5e9", "rgba(14,165,233,.13)"], ["#10b981", "rgba(16,185,129,.13)"], ["#f59e0b", "rgba(245,158,11,.15)"], ["#ec4899", "rgba(236,72,153,.13)"], ["#64748b", "rgba(100,116,139,.15)"]];

export function Shell() {
  const { me, stats, setMe } = useApp();
  const nav = useNavigate();
  const loc = useLocation();
  const outlet = useOutlet();
  const teacher = me?.role === "teacher";
  const items = teacher
    ? [["/app/classes", "Classrooms", Users], ["/app/learn", "Preview lessons", GraduationCap], ["/app/profile", "Profile", UserRound]] as const
    : [["/app", "Home", Home], ["/app/learn", "Learn", GraduationCap], ["/app/courses", "Courses", BookOpenCheck], ["/app/plan", "Planner", CalendarDays], ["/app/classes", "Classes", Users]] as const;
  async function logout() {
    await api("/auth/logout", "POST").catch(() => {});
    setMe(null); nav("/");
  }
  return (
    <div className="shell">
      <aside className="side">
        <NavLink to={teacher ? "/app/classes" : "/app"} className="logo"><Logo />EvolvEd</NavLink>
        <nav className="nav" aria-label="Main">
          {[...items, ...(teacher ? [] : ([["/app/progress", "Progress", BarChart3], ["/app/profile", "Profile", UserRound]] as const))].map(([to, label, Icon], i) => (
            <NavLink key={to} to={to} end={to === "/app"} style={{ ["--c" as any]: NAV_COLORS[i % NAV_COLORS.length][0], ["--c-soft" as any]: NAV_COLORS[i % NAV_COLORS.length][1] }}>
              <span className="nav-ico"><Icon size={17} /></span>{label}
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <button className="btn ghost sm" onClick={logout}><LogOut size={16} />Log out</button>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <NavLink to="/app" className="logo mlogo"><Logo size={28} /></NavLink>
          {stats && !teacher && (
            <>
              <NavLink to="/app/progress" className="stat-pill fire" title="Day streak" style={{ textDecoration: "none" }}><Flame size={18} />{stats.streak}<span className="sr"> day streak</span></NavLink>
              <span className="stat-pill xp" title={`Level ${stats.level}`}><Star size={18} />{stats.xp} XP</span>
            </>
          )}
          <ThemeToggle />
          <NavLink to="/app/profile" className="avatar-link" aria-label="Profile"><Avatar me={me} /></NavLink>
        </header>
        <main className="page">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={loc.pathname} initial={{ opacity: 0, y: 14, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)" }} transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
              onAnimationStart={() => window.scrollTo({ top: 0 })}>
              {outlet}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <nav className="bottom-nav" aria-label="Main">
        {(teacher ? items : ([["/app", "Home", Home], ["/app/learn", "Learn", GraduationCap], ["/app/courses", "Courses", BookOpenCheck], ["/app/plan", "Planner", CalendarDays], ["/app/progress", "Progress", BarChart3]] as const)).map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === "/app"}><Icon size={21} />{label}</NavLink>
        ))}
      </nav>
    </div>
  );
}
