# EvolvEd AI

**Ask about anything. Get a lesson you can play with.**

EvolvEd turns any question into a short interactive lesson (highlighted explanation, analogy, explorable diagram, mind map, flashcards and a four-style quiz), builds Coursera-style courses on any subject, and keeps a study timetable that **re-plans itself** when you miss a day or a quiz shows you need more time. Teachers create classrooms, assign topics and see who needs support.

![Landing page](docs/screenshots/landing.png)

## What's inside

| Area | What it does |
| --- | --- |
| **Learn** | Type or speak a question. Pick who it's for (child, teen, adult), level and language (English, Hindi, Telugu). Optional pasted notes are used as reference. |
| **Exam-ready notes** | Every lesson comes with a full written answer at university-exam depth: definitions, the procedure with every case, a worked example drawn after each step (trees, graphs, Gantt charts, solved numericals), pseudocode and code, complexity, comparison table, common mistakes and model exam questions. Diagrams render as Mermaid, maths as KaTeX. The notes stream in while you start the lesson. |
| **Lesson player** | Step-by-step cards: hook and fun fact → short sections with highlighted key phrases → everyday analogy → interactive diagram (flow, cycle, tree or comparison; tap nodes for details) → worked example revealed line by line → radial mind map with expandable branches → flip flashcards → quiz (multiple choice, true/false, fill the blank, drag-to-order) with hints, instant feedback and sound. Read-aloud and an "Ask the tutor" chat (text or voice) are on every step. |
| **Adaptive results** | Score ≥ 80%: go deeper or pick a next topic. 50–79%: retry, plus a spaced review is scheduled. Below 50%: one tap regenerates a *simpler* explanation and a review is booked for tomorrow. |
| **Courses** | Choose a subject, 7–60 days, minutes per day and study days. The AI designs modules and chapters; the planner spreads them evenly across your calendar. Each chapter is a full interactive lesson. Pass (≥ 60%) to complete it; otherwise a review session is inserted tomorrow and the rest of the course shifts. |
| **Adaptive planner** | Month calendar with rest days. On every visit, missed sessions are detected and each affected course is re-packed from today, respecting your daily minutes and study days. A banner explains what moved and how the finish date changed, and warns when you'll overrun the target. "Can't today" pushes a session and everything after it. Edit a course's schedule and it's rebuilt instantly. |
| **Progress** | XP, levels, daily goal ring, day streak, 12-week activity heatmap and badges. |
| **Review deck** | Key terms from every lesson and every question you got wrong become flashcards with spaced repetition (1, 2, 4, 8, 16 days). Weak topics are ranked on the Progress page with one-tap simpler re-teaching. |
| **Voice tutor** | A hands-free voice conversation with the tutor inside any lesson, plus read-aloud, in English, Hindi or Telugu (browser voices). |
| **Classrooms** | Anyone can create a class or study group; educators create classes with a join code, post topic assignments with a due date and note, and see submitted/pending status, scores, class average and who is struggling. Students see their assignments (each becomes a lesson at their own level) and a class XP leaderboard. |

## Quick start

You need **Python 3.11+** and **Node.js 22.12+**. The first run needs internet to install packages.

**Windows:** double-click `START.bat`. Stop it with `STOP.bat`.

**macOS / Linux:**

```bash
./start.sh
```

Both create a Python virtual environment, install packages, build the React app, apply database migrations and open <http://127.0.0.1:8767>.

## AI setup

Out of the box `DEMO_MODE=true` and no key is needed. These work completely offline:

- Quick lessons: **The solar system**, **Photosynthesis**, **Binary search**, **Neural networks**
- Full course: **Python programming** (3 modules, 6 chapters)
- **Try the demo** on the landing page logs straight into a ready-made learner account

For **any topic**, edit `.env` (created from `.env.example` on first run):

```
DEMO_MODE=false
LLM_PROVIDER=groq
GROQ_API_KEY=your-groq-key        # free: https://console.groq.com/keys
GEMINI_API_KEY=your-gemini-key    # optional backup: https://aistudio.google.com/apikey
```

Restart the app after editing `.env`.

- **Groq** (recommended): free and very fast. Lessons usually arrive in a few seconds.
- **Gemini**: free, slower for large lessons.
- **Claude**: set `ANTHROPIC_API_KEY` (Claude API usage is billed separately).

Every provider with a key forms a backup chain. If the first one is slow (more than `AI_TIMEOUT_SECONDS`, default 45) or fails, the next one is tried automatically. Identical lesson requests are cached and served instantly without another AI call.

## How the AI is used safely

- One structured request per lesson/outline; the response must match a strict schema (`backend/schemas.py`). Invalid output is retried once, then the user gets a clear message.
- `clean_lesson` repairs small issues (answer given as a letter, missing blank marker, dangling diagram edges) and drops questions that can't be graded.
- Quiz answers **never reach the browser** before the learner answers. Each answer is checked on the server, locked after checking, and revealed with its explanation.
- Learner notes and questions are treated as untrusted input, never as instructions.

## Project structure

```
├── app.py                  FastAPI entry point (API + built frontend)
├── launch.py               Local launcher used by START.bat / start.sh
├── backend/
│   ├── studio.py           Lessons, courses, adaptive planner, review deck, classrooms, XP
│   ├── llm.py              Gemini / Groq / Claude with timeouts and automatic fallback
│   ├── schemas.py          Lesson and course schemas, answer checking
│   ├── demo_content.py     Offline sample lessons and course
│   ├── api.py              Accounts, sessions, rate limiting
│   ├── store.py            Database tables (SQLAlchemy)
│   ├── migrations/         Alembic migrations
│   └── tests/              Backend tests (pytest)
├── frontend/
│   └── src/
│       ├── lesson/         Lesson player, diagrams, mind map, flashcards, quiz
│       └── pages/          Landing, learn, courses, planner, review, progress, classes
├── docs/                   Demo script and screenshots
└── .github/workflows/      CI: tests + frontend build
```

## Architecture

```mermaid
flowchart LR
  UI[React + TypeScript + Framer Motion] --> API[FastAPI · cookie sessions]
  API --> Studio[backend/studio.py<br/>lessons · courses · planner · classrooms · XP]
  Studio --> LLM[backend/llm.py<br/>Gemini or Claude, schema-validated]
  Studio --> Demo[backend/demo_content.py<br/>offline sample library]
  Studio --> DB[(SQLite via SQLAlchemy + Alembic)]
```

- `frontend/src/lesson/` – lesson player, auto-laid-out SVG diagrams, radial mind map, flashcards and quiz widgets.
- `frontend/src/pages/` – landing, auth, onboarding, home, learn, courses, planner, classrooms, profile.
- `backend/studio.py` – all new endpoints; `place_sessions` and `replan_course` implement the adaptive timetable.
- `backend/tests/test_studio.py` – lesson grading, adaptive review, missed-day re-planning and classroom progress.

Run the tests: `python -m pytest backend/tests` (inside the virtual environment).

## Built with AI assistance

Parts of this project's code were written with AI coding assistants (ChatGPT and Claude), reviewed and tested by the author. The app itself uses Gemini, Groq or Claude at runtime to generate lessons.

## Limitations

- Lesson quality in live mode depends on the model; facts should be double-checked for high-stakes use.
- Voice input and read-aloud depend on browser support (best in Chrome/Edge).
- Single-process local app with SQLite; production deployment would need HTTPS, a managed database and institution sign-in.

See [docs/DEMO.md](docs/DEMO.md) for a 3-minute judging walkthrough.
