import { motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import Lenis from "lenis";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Smooth, weighted page scrolling (landing only). */
export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    let id = 0;
    const raf = (t: number) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    const onAnchor = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (a && a.getAttribute("href")!.length > 1 && !a.getAttribute("href")!.startsWith("#/")) {
        const el = document.querySelector(a.getAttribute("href")!);
        if (el) { e.preventDefault(); lenis.scrollTo(el as HTMLElement, { offset: -20 }); }
      }
    };
    document.addEventListener("click", onAnchor);
    return () => { cancelAnimationFrame(id); lenis.destroy(); document.removeEventListener("click", onAnchor); };
  }, []);
}

const TOPICS: [string, string, string][] = [
  ["🪐", "The solar system", "Science"], ["🧠", "Neural networks", "AI"], ["🔍", "Binary search", "Coding"],
  ["🌱", "Photosynthesis", "Biology"], ["🐍", "Python basics", "Course"], ["📈", "Compound interest", "Money"],
  ["🏏", "How cricket works", "Sport"], ["🧬", "DNA replication", "Biology"], ["⚡", "Electric circuits", "Physics"],
  ["🏛️", "The Mughal Empire", "History"], ["🎵", "Music theory", "Arts"], ["🌋", "Volcanoes", "Earth"],
  ["🧮", "Derivatives", "Maths"], ["💾", "How databases work", "Coding"], ["🌍", "Climate change", "Science"],
  ["🗣️", "Telugu grammar", "Language"], ["🕳️", "Black holes", "Space"], ["🔐", "Encryption", "Security"],
];
const CW = 210, CH = 150, GAP = 22, COLS = 6, ROWS = 3;

/** Infinite, draggable wall of topic cards behind the wordmark. */
export function TopicWall({ onPick }: { onPick: (topic: string) => void }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const [, force] = useState(0);
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean; vx: number; vy: number; t: number } | null>(null);
  const W = COLS * (CW + GAP), H = ROWS * (CH + GAP);
  useEffect(() => {
    let id = 0;
    const tick = () => {
      if (!drag.current) { x.set(x.get() - 0.25); }
      force((n) => (n + 1) % 1000000);
      id = requestAnimationFrame(tick);
    };
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [x]);
  const wrap = (v: number, m: number) => ((v % m) + m) % m;
  const cells = [];
  for (let r = -1; r <= ROWS; r++) {
    for (let c = -1; c <= COLS; c++) {
      const i = wrap(r * COLS + c + (r % 2 ? 3 : 0), TOPICS.length);
      const px = wrap(c * (CW + GAP) + x.get() + (r % 2 ? (CW + GAP) / 2 : 0), W + (CW + GAP)) - (CW + GAP);
      const py = wrap(r * (CH + GAP) + y.get(), H + (CH + GAP)) - (CH + GAP);
      cells.push({ key: `${r}:${c}`, i, px, py });
    }
  }
  return (
    <div className="wall"
      onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); drag.current = { sx: e.clientX, sy: e.clientY, ox: x.get(), oy: y.get(), moved: false, vx: 0, vy: 0, t: performance.now() }; }}
      onPointerMove={(e) => {
        const d = drag.current; if (!d) return;
        const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
        if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true;
        x.set(d.ox + dx); y.set(d.oy + dy);
      }}
      onPointerUp={(e) => {
        const d = drag.current; drag.current = null;
        if (d && !d.moved) {
          const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-topic]") as HTMLElement | null;
          if (el) onPick(el.dataset.topic!);
        }
      }}>
      {cells.map(({ key, i, px, py }) => (
        <div key={key} className="wall-card" data-topic={TOPICS[i][1]} style={{ transform: `translate3d(${px}px, ${py}px, 0)` }}>
          <span className="wall-emoji">{TOPICS[i][0]}</span>
          <b>{TOPICS[i][1]}</b>
          <span className="mono-label">{TOPICS[i][2]}</span>
        </div>
      ))}
    </div>
  );
}

/** Words light up one by one as the paragraph scrolls through the viewport. */
export function ScrollWords({ text, accent = [] }: { text: string; accent?: string[] }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className="scroll-words">
      {words.map((w, i) => <Word key={i} p={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} accent={accent.includes(w.replace(/[.,]/g, ""))}>{w}</Word>)}
    </p>
  );
}
function Word({ p, range, accent, children }: { p: MotionValue<number>; range: [number, number]; accent: boolean; children: ReactNode }) {
  const o = useTransform(p, range, [0.14, 1]);
  return <motion.span style={{ opacity: o }} className={accent ? "serif" : undefined}>{children} </motion.span>;
}

/** Pinned section whose slides move sideways as you scroll down. */
export function Pipeline({ slides }: { slides: { title: string; text: string; visual: ReactNode }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const xPct = useTransform(smooth, [0, 1], ["0%", `-${(slides.length - 1) * 100}%`]);
  const [idx, setIdx] = useState(0);
  useEffect(() => smooth.on("change", (v) => setIdx(Math.min(slides.length - 1, Math.round(v * (slides.length - 1))))), [smooth, slides.length]);
  return (
    <section ref={ref} className="pipeline" style={{ height: `${slides.length * 90}vh` }}>
      <div className="pipeline-sticky">
        <div className="pipeline-head">
          <div><span className="mono-label">03 / How it works</span><h2>From one question to <span className="serif">a habit.</span></h2></div>
          <div className="pipeline-count"><b>{String(idx + 1).padStart(2, "0")}</b><span>/ {String(slides.length).padStart(2, "0")}</span></div>
        </div>
        <div className="pipeline-track-wrap">
          <motion.div className="pipeline-track" style={{ x: xPct }}>
            {slides.map((s, i) => (
              <div key={i} className="pipeline-slide">
                <div className="pipeline-visual">{s.visual}</div>
                <div className="pipeline-copy"><span className="mono-label">Step {i + 1}</span><h3>{s.title}</h3><p className="muted">{s.text}</p></div>
              </div>
            ))}
          </motion.div>
        </div>
        <div className="pipeline-bar"><motion.i style={{ scaleX: smooth }} /></div>
      </div>
    </section>
  );
}

/** Fade + rise when scrolled into view. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] }}>
      {children}
    </motion.div>
  );
}

/** Wordmark that shrinks and fades as the hero scrolls away. */
export function HeroWordmark() {
  const { scrollY } = useScroll();
  const scale = useTransform(scrollY, [0, 500], [1, 0.82]);
  const opacity = useTransform(scrollY, [0, 450], [1, 0.15]);
  const yy = useTransform(scrollY, [0, 500], [0, 80]);
  return <motion.div className="wordmark" aria-hidden="true" style={{ scale, opacity, y: yy }}>EvolvEd</motion.div>;
}
