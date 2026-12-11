import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Sprout,
  MoveUpRight,
  ArrowRight,
  ScanSearch,
  FlaskConical,
  AudioLines,
  BookOpen,
  Menu,
  X,
} from "lucide-react";
import { Plant } from "./Botanical";
export const Brand = () => (
  <Link className="brand" to="/">
    <span className="seal">
      <Sprout size={24} />
    </span>
    EvolvEd <i>AI</i>
  </Link>
);
const modules = [
  {
    name: "DoubtZero",
    sub: "Misconception discovery",
    icon: ScanSearch,
    copy: "Find the missing piece in your understanding with questions that probe beneath the surface.",
    link: "Explore DoubtZero",
    detail: "Try this diagnostic",
    question:
      "A tree node has two children. Can any key in its right subtree replace it?",
    answer:
      "For distinct keys, use the minimum key in the right subtree if replacing with the successor. An arbitrary key can break ordering.",
  },
  {
    name: "StudyGenome",
    sub: "Adaptive learning lab",
    icon: FlaskConical,
    copy: "Try different ways to learn a concept, then compare what you can explain and apply.",
    link: "Explore StudyGenome",
    detail: "Try this experiment",
    question:
      "Trace a tree visually, then explain the same deletion step by step. Which helped you reconstruct the rule?",
    answer:
      "Use a comparable comprehension check after each approach. A single result is a starting point for another experiment.",
  },
  {
    name: "VivaVerse",
    sub: "Intelligent viva studio",
    icon: AudioLines,
    copy: "Put your reasoning into words in a viva that adapts to each answer you give.",
    link: "Explore VivaVerse",
    detail: "Try this viva prompt",
    question:
      "After copying the inorder successor, how would you remove its original node?",
    answer:
      "The successor has no left child. Replace its original link with its right child, if present.",
  },
];
export function PublicNav() {
  const [open, set] = useState(false);
  return (
    <header>
      <div className="bar">
        <Brand />
        <nav className={open ? "open" : ""}>
          <Link to="/how" onClick={() => set(false)}>
            How it works
          </Link>
          <Link to="/educators" onClick={() => set(false)}>
            For educators
          </Link>
          <Link to="/about" onClick={() => set(false)}>
            About
          </Link>
        </nav>
        <div className="inline">
          <Link to="/login" className="login">
            Log in
          </Link>
          <Link to="/register" className="btn small">
            Start learning <ArrowRight size={16} />
          </Link>
          <button
            className="mobile icon"
            aria-label="Toggle navigation"
            onClick={() => set(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer>
      <Brand />
      <span>Discover. Adapt. Master. Evolve.</span>
      <Link to="/help">Help</Link>
      <Link to="/privacy">Privacy</Link>
    </footer>
  );
}
export function Landing() {
  const [active, set] = useState(-1);
  return (
    <>
      <PublicNav />
      <main className="landing">
        <section className="hero">
          <div className="intro">
            <div className="eyebrow">
              <span className="dash" /> Adaptive learning studio
            </div>
            <h1>
              Learning should
              <br />
              <em>evolve</em> with you.
            </h1>
            <p>
              Discover the doubts you never knew you had, find the learning
              methods that work for you, and build genuine understanding with
              intelligent AI agents.
            </p>
            <div className="actions">
              <Link className="btn" to="/register">
                Start learning <ArrowRight size={17} />
              </Link>
              <Link className="secondary" to="/how">
                Explore how it works <MoveUpRight size={16} />
              </Link>
            </div>
          </div>
          <figure className="plate">
            <div className="platehead">
              <span>Botanical study</span>
              <Sprout size={17} />
            </div>
            <Plant />
            <figcaption>
              The adaptive learning cycle <i>Fig. 01</i>
            </figcaption>
          </figure>
        </section>
        <div className="cycle">
          {["Discover", "Experiment", "Learn", "Verify", "Evolve"].map(
            (s, i) => {
              const I = [
                ScanSearch,
                FlaskConical,
                BookOpen,
                AudioLines,
                Sprout,
              ][i];
              return (
                <div key={s}>
                  <I size={18} />
                  {s}
                  {i < 4 && <span className="line" />}
                </div>
              );
            },
          )}
        </div>
        <section className="systems">
          <div className="eyebrow">
            <span className="dash" /> The learning ecosystem
          </div>
          <h2>
            Three studios. <em>One learning journey.</em>
          </h2>
          <div className="modulegrid">
            {modules.map((m, i) => (
              <article key={m.name} className={"module m" + i}>
                <m.icon size={29} />
                <p className="eyebrow">{m.sub}</p>
                <h3>{m.name}</h3>
                <p>{m.copy}</p>
                <button
                  className="textbtn"
                  aria-expanded={active === i}
                  onClick={() => set(active === i ? -1 : i)}
                >
                  {m.link} <MoveUpRight size={15} />
                </button>
                {active === i && (
                  <aside>
                    <b>{m.detail}</b>
                    <p>{m.question}</p>
                    <details>
                      <summary>See explanation</summary>
                      <p>{m.answer}</p>
                    </details>
                  </aside>
                )}
              </article>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
const articles: Record<string, [string, string, [string, string][]]> = {
  how: [
    "How it works",
    "A learning cycle that remembers your reasoning.",
    [
      [
        "Discover",
        "Choose a DSA topic and attach notes. A diagnostic question uncovers evidence for a possible misconception.",
      ],
      [
        "Experiment and learn",
        "Compare a visual trace with a step-by-step lesson. Each comprehension check becomes part of your topic history.",
      ],
      [
        "Verify and evolve",
        "Explain your reasoning in a two-turn viva. Your responses update the knowledge map and the planner schedules recovery or revision.",
      ],
    ],
  ],
  educators: [
    "For educators",
    "See where your class needs another explanation.",
    [
      [
        "Create a classroom",
        "Register as an educator and give students your classroom code.",
      ],
      [
        "Review shared outcomes",
        "Students who join share their completed assessment summaries. Private answers and uploaded notes stay in their workspace.",
      ],
      [
        "Plan the next class",
        "Use topic-level recovery recommendations to choose a worked example. Academic decisions remain with the teacher.",
      ],
    ],
  ],
  about: [
    "About EvolvEd AI",
    "The AI should learn how to teach while you learn what to study.",
    [
      [
        "The studio",
        "DoubtZero, StudyGenome and VivaVerse share one learning history so each assessment informs the next activity.",
      ],
      [
        "The subject",
        "Explore Binary Search and Binary Search Trees in the Data Structures and Algorithms studio.",
      ],
    ],
  ],
  privacy: [
    "Privacy",
    "You control your study records.",
    [
      [
        "What is stored",
        "Account details, extracted notes, answers, classroom memberships and study tasks are stored in the configured database.",
      ],
      [
        "Provider and classroom sharing",
        "In live mode, answer text and selected passages go to Gemini. Educators see completed assessment summaries only while you belong to their class.",
      ],
      [
        "Deletion",
        "Remove individual materials in Study Materials. Delete your account and its learning history in Settings. Saved session excerpts persist until the account is deleted.",
      ],
    ],
  ],
  help: [
    "Help",
    "Getting started with the learning studio.",
    [
      [
        "First session",
        "Create a student account, set your objective and choose a topic in Doubt Detective. Uploading notes is optional.",
      ],
      [
        "Resume your work",
        "Open My Workspace to resume an unfinished session. The journal keeps the full transcript.",
      ],
      [
        "Offline demonstration",
        "Demo mode uses curated DSA questions and a small rule-based rubric. Live assessment requires a configured Gemini key.",
      ],
    ],
  ],
};
export function Article({ page }: { page: string }) {
  const [label, title, sections] = articles[page];
  return (
    <>
      <PublicNav />
      <main className="article">
        <p className="eyebrow">{label}</p>
        <h1>{title}</h1>
        {sections.map(([h, p]) => (
          <section key={h}>
            <h2>{h}</h2>
            <p>{p}</p>
          </section>
        ))}
        <Link className="btn" to="/register">
          Start learning <ArrowRight size={16} />
        </Link>
      </main>
      <Footer />
    </>
  );
}
