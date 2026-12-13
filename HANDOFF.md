# Handoff notes

Read this before continuing work on EvolvEd AI.

## Run it

1. Install Python 3.11+ and Node.js 22.12+.
2. Copy `.env.example` to `.env` and add an API key (Groq is fastest and free: https://console.groq.com/keys). Set `DEMO_MODE=false`.
3. Windows: double-click `START.bat`. macOS/Linux: `./start.sh`. The app opens at http://127.0.0.1:8767.
4. No key? Leave `DEMO_MODE=true`. The sample topics, the Python course and "Try the demo" work offline.

## What's built

- Landing page with smooth scrolling, a draggable topic wall, scroll-lit statement, light/dark theme.
- Learn: quick lessons on any topic (text, voice, PDF upload with retrieval), or full courses on a schedule.
- Exam-ready study notes on every lesson (`backend/notes.py`): a full Markdown answer (definitions, how it works, a worked example drawn after every step, pseudocode + code, complexity, comparison, exam questions). Written in the background by `GEMINI_NOTES_MODEL` (default gemini-3.5-flash, chosen because it traces worked examples correctly; Groq/flash-lite are fallbacks) and streamed to the player's "Full explanation" step via `GET /api/lessons/{id}/notes`. Rendered by `frontend/src/lesson/Markdown.tsx` (Mermaid diagrams, KaTeX maths, highlighted code, tables). Sample lessons ship notes in `backend/demo_notes/`.
- Lesson player: visual section cards (icons, compare, steps, stat, timeline, myth vs fact, cycle, bars) with emoji points, analogy, explorable diagram, mind map, flashcards, quiz in 4 styles (optional), results with XP, "Explain it simpler", voice tutor chat.
- Courses: modules and chapters spread across chosen study days; low quiz scores add a simpler "Re-learn" session and shift the plan; high scores move the next chapter earlier.
- Planner: today hero (progress ring, plan streak, "Up next"), two-week day strip and month view, drag a session onto another day to move it, focus timer for personal sessions, quick-add chips, course progress rings, Can't today / Away N days re-planning.
- Profile picture: cropped/resized in the browser, stored in `data/avatars/`, served by `GET /api/avatars/{id}`.
- Progress: level, streak, XP, 12-week heatmap, weak topics (from wrong answers), colourful badges.
- Classes: anyone creates a class with a join code, assigns topics, sees scores and who is struggling; class leaderboard.
- AI: Groq / Gemini / Claude with timeouts, automatic fallback and lesson caching (`backend/llm.py`).

## Where things are

- `backend/studio.py`: all app endpoints and the adaptive planner (`place_sessions`, `replan_course`).
- `backend/schemas.py`: lesson format; change it here and in the prompt in `studio.py` together.
- `backend/demo_content.py`: offline sample lessons.
- `frontend/src/lesson/`: lesson player and visuals. `frontend/src/pages/`: screens. `frontend/src/styles.css`: theme (later rules override earlier ones).

## Checks before submitting

- `python -m pytest backend/tests` should pass (16 tests).
- `cd frontend && npm run build` should succeed.
- Generate one live lesson on a new topic and check the visuals and quiz appear.
- Never commit `.env`.

## Submission

- `docs/DEMO.md`: 3-minute demo video script.
- The README includes a prior-work disclosure section idea and an "AI assistance" note. Keep both honest for each hackathon's rules.
