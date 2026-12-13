# EvolvEd AI

> **Ask about anything. Get an exam-ready answer and a lesson you can play with.**

EvolvEd AI is an adaptive learning studio that turns a learner's question into a structured study answer and an interactive lesson. It also helps learners stay consistent with AI-assisted courses, a planner that adjusts when plans change, spaced-repetition revision, and collaborative classrooms.

[![CI](https://github.com/piajain2662-droid/hackathon1/actions/workflows/ci.yml/badge.svg)](https://github.com/piajain2662-droid/hackathon1/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
![Python](https://img.shields.io/badge/Python-3.11%2B-blue)
![React](https://img.shields.io/badge/React-19-149eca)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6)
![FastAPI](https://img.shields.io/badge/API-FastAPI-009688)

## Contents

- [Why EvolvEd?](#why-evolved)
- [Features](#features)
- [How it works](#how-it-works)
- [Technology stack](#technology-stack)
- [Run locally](#run-locally)
- [Configure live AI](#configure-live-ai)
- [Demo mode](#demo-mode)
- [Tests and build](#tests-and-build)
- [Project structure](#project-structure)
- [Responsible AI and security](#responsible-ai-and-security)
- [Limitations](#limitations)
- [Acknowledgements](#acknowledgements)

## Why EvolvEd?

Students often switch between videos, notes, chatbots, flashcards and separate timetable apps. EvolvEd brings learning, exam preparation, practice and planning into one place.

The goal is not just to provide an answer. It is to help learners understand a topic, practise it, identify gaps and decide what to study next.

## Features

| Feature | What learners can do |
| --- | --- |
| **Learn** | Ask a question by text or voice, choose a learner level and language, and optionally provide notes as reference material. |
| **Exam-ready study notes** | Get structured explanations with definitions, procedures, worked examples, pseudocode or code, complexity analysis, comparisons, common mistakes and likely exam questions. |
| **Interactive lesson player** | Explore short lesson sections, analogies, diagrams, a mind map, flashcards and quizzes. |
| **Visual learning** | Interact with diagrams and reveal worked examples step by step. Mermaid diagrams and mathematical notation are rendered in the lesson. |
| **Adaptive practice** | Receive feedback and recommendations based on quiz performance, including a simpler explanation or a scheduled review. |
| **Courses** | Generate a multi-day course with modules and chapters, based on a subject, study duration and daily time commitment. |
| **Adaptive planner** | View study sessions on a calendar. Missed sessions and changed availability can trigger a revised schedule. |
| **Spaced repetition** | Review key terms and questions answered incorrectly using a spaced review schedule. |
| **Voice support** | Use read-aloud and a voice tutor where supported by the browser. |
| **Classrooms** | Create a class or study group, share a join code, assign topics and review learner submissions and scores. |
| **Progress** | Track XP, levels, streaks, activity and topics that may need more practice. |

Learner-facing language options include English, Hindi and Telugu. Voice features depend on browser speech support.

## How it works

At a high level, the React application sends requests to the FastAPI backend. Backend services coordinate lesson and course workflows, validate structured AI output, store learning data and serve the built frontend.

```mermaid
flowchart TD
    Learner[Student or educator] --> Web[React + TypeScript frontend]
    Web --> API[FastAPI application]
    API --> Studio[Learning studio workflows]
    Studio --> AI[AI provider layer]
    AI --> Providers[Groq / Gemini / Claude]
    Studio --> Demo[Offline demo content]
    Studio --> DB[(SQLite database)]
    API --> Web
```

The AI provider layer can try configured providers in order and fall back to another provider when a request fails. Structured responses are validated against backend schemas before being used by the application.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, React Router |
| UI and visualisation | Framer Motion, Mermaid, KaTeX, React Markdown, Highlight.js, Lucide |
| Backend | Python, FastAPI, Uvicorn |
| Data and migrations | SQLite, SQLAlchemy, Alembic |
| AI providers | Groq, Google Gemini, optional Anthropic Claude |
| Document and retrieval tooling | pypdf, FAISS |
| Quality checks | pytest, TypeScript compiler, Vite production build, GitHub Actions |

## Run locally

### Prerequisites

- Python **3.11 or newer**
- Node.js **22.12 or newer**, with npm
- Internet access for the initial dependency installation

### Windows

1. Download or clone this repository.
2. Open the project folder.
3. Double-click `START.bat`.
4. Wait for the backend and frontend build to complete. The application opens in your browser at **http://127.0.0.1:8767**.
5. To stop the managed local server, use `STOP.bat`.

### macOS or Linux

From the repository root:

```bash
chmod +x start.sh
./start.sh
```

The launch scripts create a Python virtual environment if needed, install the backend and frontend dependencies, build the frontend, apply database migrations and start the local application.

> **First run:** dependency installation needs an internet connection. The app is intended to run locally; this repository does not provide a hosted public demo.

## Configure live AI

EvolvEd starts in offline demo mode by default. To generate lessons for other topics using a live AI provider:

1. Copy `.env.example` to a new file named `.env` in the project root.
2. Set `DEMO_MODE=false`.
3. Choose a first provider with `LLM_PROVIDER` (`groq`, `gemini` or `anthropic`).
4. Add the API key for that provider. You can add other provider keys as fallbacks.
5. Restart the application.

Example configuration:

```dotenv
DEMO_MODE=false
LLM_PROVIDER=groq

GROQ_API_KEY=your-groq-api-key
GEMINI_API_KEY=your-gemini-api-key
# Optional; Anthropic API usage is billed separately.
ANTHROPIC_API_KEY=your-anthropic-api-key
```

Get keys from the providers' official consoles:

- [Groq Console](https://console.groq.com/keys)
- [Google AI Studio](https://aistudio.google.com/apikey)
- [Anthropic Console](https://console.anthropic.com/)

The exact model names and timeout settings can be adjusted through the variables documented in `.env.example`.

**Never commit your `.env` file or publish API keys.** The committed `.env.example` is intended to contain variable names and safe defaults only.

## Demo mode

You can explore the core experience without an AI API key by keeping:

```dotenv
DEMO_MODE=true
```

The offline sample content includes lessons on:

- The solar system
- Photosynthesis
- Binary search
- Neural networks

A sample Python programming course is also included. Use **Try the demo** on the landing page to enter the ready-made learner experience.

## Tests and build

Run backend tests from the repository root after activating the virtual environment:

```bash
python -m pytest -q backend/tests
```

Build and type-check the frontend:

```bash
cd frontend
npm ci
npm run build
```

GitHub Actions runs backend tests and the frontend build on pushes and pull requests. See [the CI workflow](.github/workflows/ci.yml).

## Project structure

```text
.
├── app.py                    FastAPI application entry point
├── launch.py                 Local server launcher
├── START.bat                 Windows setup and start script
├── STOP.bat                  Windows stop script
├── start.sh                  macOS/Linux start script
├── requirements.txt          Python dependencies
├── .env.example              Safe environment-variable template
├── backend/
│   ├── api.py                Accounts, sessions and API routes
│   ├── studio.py             Lessons, courses, planner and classrooms
│   ├── llm.py                AI provider integration and fallback
│   ├── notes.py              Exam-ready study-note generation
│   ├── schemas.py            Structured data validation
│   ├── store.py              Database models and persistence
│   ├── migrations/           Alembic database migrations
│   └── tests/                Backend tests
├── frontend/
│   ├── package.json          Frontend dependencies and scripts
│   └── src/
│       ├── lesson/           Lesson player and learning components
│       └── pages/            Application pages
├── docs/
│   └── DEMO.md               Short demo walkthrough
└── .github/
    └── workflows/            GitHub Actions CI
```

## Responsible AI and security

- AI-generated explanations can contain mistakes. Learners should verify important facts, especially for high-stakes decisions.
- Structured AI responses are checked against backend schemas before use.
- Quiz answers are checked on the server and are not sent to the browser before the learner answers.
- Learner-provided notes and questions are treated as reference input, not as instructions to the AI.
- Keep credentials in the local `.env` file or an appropriate secrets manager. Do not commit secrets, personal learner data or private datasets.

## Limitations

- Live lesson quality and availability depend on the selected AI provider, its model and API limits.
- Voice input and read-aloud depend on browser support; Chrome and Edge are recommended.
- The current setup is a local, single-process application using SQLite. A production deployment would need deployment-specific security hardening, HTTPS, a managed database and appropriate institutional authentication.

## Acknowledgements

Parts of the code were developed with assistance from AI coding tools, including ChatGPT and Claude, and reviewed and tested by the author. At runtime, EvolvEd can use Groq, Google Gemini or Anthropic Claude to generate learning content.

For a guided presentation, see [docs/DEMO.md](docs/DEMO.md). For project handoff notes, see [HANDOFF.md](HANDOFF.md).
