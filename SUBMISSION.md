# EvolvEd AI: Devfolio submission (copy and paste)

---

## Project name
EvolvEd AI

## Tagline (pick one)
1. **Ask any question. Get an exam-ready answer and a lesson you can actually play with.** (recommended)
2. Your AI tutor, exam notes and study planner in one place.
3. From doubt to exam-ready in minutes, not hours.

---

## Description (about 350 words)

**EvolvEd AI** is an AI study companion that turns any question into an exam-ready answer and an interactive lesson. It's built for students who need to understand a topic and score in it.

Today, a student preparing for exams jumps between YouTube, PDFs and chatbots. Most answers are either too shallow for a 10-mark question or too long to revise from. Generic chatbots also get worked examples wrong, like an AVL tree with incorrect balance factors. EvolvEd fixes this by giving two clear choices after every question.

**Exam-ready answer:** a complete written answer in the style of a topper's notes. It has precise definitions, the full procedure with every case, and a worked example redrawn after each step (trees, graphs, Gantt charts, solved numericals). It also includes pseudocode and code, complexity analysis, a comparison table, common mistakes and likely exam questions. The answer starts appearing within seconds. The main explanation and the worked example are generated in parallel, and tree diagrams are re-checked by code so that heights and balance factors are always correct.

**Interactive lesson:** short, focused sections with tap-to-focus visuals, an analogy, an explorable diagram, a mind map, flashcards and a quiz. You can skip any question when time is short.

Beyond single questions, EvolvEd builds **full courses** on any subject, from 7 to 60 days. The AI designs the modules and chapters, and an **adaptive planner** spreads them across your calendar. If you miss a day or score poorly, the plan re-arranges itself and shows how your finish date changed. Every key term and every mistake becomes a **spaced-repetition flashcard** for revision.

Students can upload their own PDFs or notes and learn from them. A voice tutor answers follow-up questions in English, Hindi or Telugu. Teachers and study groups can create **classrooms**, assign topics with due dates, and see scores, averages and who is struggling.

Under the hood, EvolvEd uses React and TypeScript on the frontend and FastAPI with SQLite on the backend. It runs on Groq and Google Gemini with automatic fallback between providers, so it keeps working when one service is busy. Quiz answers are checked on the server and never sent to the browser early, so practice stays honest.

EvolvEd AI makes studying faster, more accurate and personal, from the first doubt to the final exam.

---

## The problem it solves

Students, especially engineering students before exams, waste hours jumping between YouTube, PDFs and chatbots. The answers they find are usually too shallow for a 10-mark question, or too long to revise from. Generic AI chatbots also get worked examples wrong: an AVL tree with the wrong balance factor, or a Gantt chart that doesn't add up. Study plans fall apart the moment you miss a day.

**EvolvEd AI turns any question into two things:**

- **An exam-ready answer.** It reads like a topper's notes: definitions, the full procedure with every case, a worked example drawn step by step (trees, graphs, Gantt charts, solved numericals), pseudocode and code, complexity, a comparison table, common mistakes and likely exam questions. It starts appearing in a few seconds.
- **An interactive lesson** for when you want to understand it rather than mug it up. You get short sections, tap-to-focus visuals, an analogy, an explorable diagram, a mind map, flashcards and a quiz, with a "skip question" option when you're short on time.

**What people use it for**

- **Exam prep:** ask "Explain AVL tree deletion" and get a full answer with the tree redrawn after every rotation.
- **Learning a new subject:** build a full course on any topic (7 to 60 days). The AI designs the modules and chapters and spreads them across your calendar.
- **Staying on track:** a planner that re-plans itself when you miss a day, or when a quiz shows you need more time.
- **Revision:** key terms and every question you got wrong become spaced-repetition flashcards (1, 2, 4, 8, 16 days).
- **Studying your own material:** upload a PDF or your notes and the lesson is built from them.
- **Teachers and study groups:** create a class with a join code, assign topics with due dates, and see scores, the class average and who is struggling.
- **Learners of every level:** answers adapt to the learner (school student, college student or adult), their level and their language (English, Hindi, Telugu). There's also a voice tutor and read-aloud.

**How it makes things easier and safer**

- **One place instead of five tabs:** answer, practice, revision and schedule live together.
- **Accuracy checks:** tree diagrams are re-checked by code. Heights and balance factors are recalculated from the drawn tree, so a wrong number from the AI gets corrected before you see it.
- **Fair quizzes:** quiz answers never reach the browser before you answer, and every answer is checked on the server.
- **Safe with your notes:** uploaded notes are treated as reference material, never as instructions to the AI.
- **Works without internet AI:** a demo mode with sample lessons runs with no API key.

---

## Challenges we ran into

**1. The AI drew wrong trees.**
Our first model gave confident but wrong AVL deletion traces: the wrong rotation case, or balance factors that didn't match the tree. For an exam tool that's worse than no answer. We tested several models on the same AVL, scheduling and circuit questions and checked every trace by hand.
- We rewrote the prompt so the worked example is produced in its own careful pass, with the model told to verify every state.
- We added a code-level safety net. For binary search tree diagrams, we parse the Mermaid graph, rebuild the tree and recompute every height and balance factor. Mislabelled values (usually the root) are fixed automatically.

**2. The exam answer took over a minute.**
The most accurate model was overloaded and sometimes sat silent for 30 seconds to 3 minutes before writing a word. We fixed it in three steps:
- **Start early:** the answer starts generating in the background the moment a lesson is created, before the student even clicks "Exam-ready answer".
- **Split the work:** the main answer streams from a fast model, while the worked example is written in parallel with more reasoning. The two are merged when both finish, and a placeholder holds the example's spot until it lands.
- **Give up quickly on a stuck model:** if a model is silent for too long, we move to the next one.

The first words now appear in about 1 to 6 seconds, and the full answer takes 15 to 40 seconds.

**3. Free AI APIs fail in creative ways.**
We hit Groq's 413 "request too large", its token-per-minute limits, and 400 "Failed to generate JSON". Gemini returned 503 "high demand" and JSON cut off halfway because thinking used up the token budget.
- We built a provider chain (Groq, then Gemini, then a backup Gemini model) with retries in a simpler JSON mode.
- We unwrap answers that come back wrapped in a list and validate everything against a strict schema.
- Identical questions are served from a cache instantly.

**4. Diagrams that wouldn't render.**
Model-written Mermaid broke on labels like `30 (h=2)`. The empty placeholder nodes used to position single children showed up as stray boxes, and highlighted nodes became unreadable in dark mode. We wrote a small Mermaid "tidy" pass that:
- quotes labels safely;
- turns placeholder edges invisible;
- drops styles for nodes that were removed;
- forces readable text colour.

**5. Making the planner re-plan itself.**
Missed sessions had to be detected on each visit and every affected course re-packed from today, while respecting study days and daily time and warning when the finish date slips. Getting this right without duplicating or losing sessions took several rounds of tests.

---

## Tracks applied
Choose from the tracks shown in the Devfolio form. These fit best:
- **AI / ML** (main fit)
- **Education / EdTech**, if offered
- **Open Innovation**, if offered

## Technologies used
Type these as tags:

**Frontend**
- React, TypeScript, Vite, React Router
- Framer Motion, Lucide icons
- Mermaid (diagrams), KaTeX (maths), react-markdown, highlight.js

**Backend**
- Python, FastAPI, Uvicorn
- SQLite, SQLAlchemy, Alembic
- Pydantic (schemas), httpx

**AI**
- Groq (gpt-oss-120b), Google Gemini (Gemini 3 Flash / 3.5 Flash), optional Anthropic Claude
- FAISS (search over uploaded notes), LangGraph, pypdf (PDF upload)

**Browser APIs**
- Web Speech API (voice tutor and read-aloud)

## Platforms
- **Web** (tick this one only). It works in desktop and mobile browsers.

---

## Project links (how to give the link)

Devfolio needs links that a judge can open. `http://127.0.0.1:8767` only works on your own computer, so don't submit that.

1. **GitHub repository (required):** push the project to a public GitHub repo and paste its link, e.g. `https://github.com/<your-username>/evolved-ai`.
   - Never upload `.env`. It contains your API keys. `.env.example` is safe.
2. **Demo video (strongly recommended):** a 2 to 3 minute screen recording uploaded to YouTube as **Unlisted**. Paste the link in the video field. Suggested flow:
   1. Ask "Explain AVL tree deletion".
   2. Open the exam-ready answer and show the trees and code.
   3. Show the interactive lesson and quiz (with skip question).
   4. Show the planner and a course.
   5. Switch between light and dark mode.
3. **Live demo (optional):** if you want a link judges can click, the app can be deployed to a free host such as Render, which runs FastAPI and serves the built React app. Add the API keys there as environment variables, not in the code.

---

## Project media (images to upload)
Devfolio usually takes 3 to 5 images (16:9 works best). Take fresh screenshots of the **new design**. The ones in `docs/screenshots/` are from the older purple design.

1. **Cover image:** the Learn page ("What do you want to understand?") with a question typed in.
2. **Exam-ready answer:** the AVL deletion answer showing a tree diagram and the contents list.
3. **Interactive lesson:** a section card with the tiles on top, plus one quiz question.
4. **Planner:** the week view with sessions and courses.
5. **Course or classroom page:** shows it's more than a chatbot.

Tip: use 1280 × 720 or larger, in the same theme (all light or all dark) so they look consistent.
