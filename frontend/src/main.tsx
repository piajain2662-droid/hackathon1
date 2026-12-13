import { StrictMode, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import "./styles.css";
import { AppProvider, useApp } from "./app";
import { Loading, initTheme } from "./ui";
initTheme();
import { Shell } from "./shell";
import { Landing } from "./pages/Landing";
import { Auth } from "./pages/Auth";
import { Onboarding } from "./pages/Onboarding";
import { Home } from "./pages/Home";
import { Progress } from "./pages/Progress";
import { Learn, LessonPage } from "./pages/Learn";
import { Courses, CoursePage, ChapterPage } from "./pages/Courses";
import { Planner } from "./pages/Planner";
import { Classrooms } from "./pages/Classrooms";
import { Profile } from "./pages/Profile";

function Private({ children }: { children: ReactNode }) {
  const { me, ready } = useApp();
  if (!ready) return <Loading />;
  if (!me) return <Navigate to="/login" replace />;
  if (me.role === "student" && !me.settings.onboarded) return <Navigate to="/welcome" replace />;
  return <>{children}</>;
}
function StudentOnly({ children }: { children: ReactNode }) {
  const { me } = useApp();
  return me?.role === "teacher" ? <Navigate to="/app/classes" replace /> : <>{children}</>;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/signup" element={<Auth mode="signup" />} />
      <Route path="/welcome" element={<Onboarding />} />
      <Route path="/app" element={<Private><Shell /></Private>}>
        <Route index element={<StudentOnly><Home /></StudentOnly>} />
        <Route path="learn" element={<Learn />} />
        <Route path="lesson/:id" element={<LessonPage />} />
        <Route path="courses" element={<StudentOnly><Courses /></StudentOnly>} />
        <Route path="courses/:id" element={<StudentOnly><CoursePage /></StudentOnly>} />
        <Route path="courses/:id/chapter/:index" element={<StudentOnly><ChapterPage /></StudentOnly>} />
        <Route path="progress" element={<StudentOnly><Progress /></StudentOnly>} />
        <Route path="plan" element={<StudentOnly><Planner /></StudentOnly>} />
        <Route path="classes" element={<Classrooms />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <AppProvider><App /></AppProvider>
      </HashRouter>
    </MotionConfig>
  </StrictMode>,
);
