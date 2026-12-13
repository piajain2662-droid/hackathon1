import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { api, type Me, type Stats } from "./api";

type Toast = { id: number; text: string; err?: boolean };
type Ctx = {
  me: Me | null; stats: Stats | null; ready: boolean;
  setMe: (m: Me | null) => void; setStats: (s: Stats) => void;
  refresh: () => Promise<void>; toast: (text: string, err?: boolean) => void;
};
const AppCtx = createContext<Ctx>(null!);
export const useApp = () => useContext(AppCtx);

export function AppProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(0);
  const toast = useCallback((text: string, err = false) => {
    const id = ++seq.current;
    setToasts((t) => [...t, { id, text, err }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  const refresh = useCallback(async () => {
    try {
      const m = await api<Me>("/me");
      setMe(m);
      if (m.role === "student") setStats(await api<Stats>("/me/stats"));
    } catch { setMe(null); }
    setReady(true);
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  return (
    <AppCtx.Provider value={{ me, stats, ready, setMe, setStats, refresh, toast }}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className={"toast" + (t.err ? " err" : "")}>{t.text}</div>)}
      </div>
    </AppCtx.Provider>
  );
}
