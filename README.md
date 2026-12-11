# EvolvEd AI

**Discover. Adapt. Master. Evolve.**

EvolvEd is a local-first learning studio for Data Structures and Algorithms. A learner who can quote the BST deletion rule may still choose the wrong successor. DoubtZero records that reasoning, StudyGenome offers a recovery lesson, and VivaVerse tests whether the learner can apply the rule to another tree. A shared history connects each decision to the next activity.

![EvolvEd AI landing page](docs/screenshots/landing.png)

## Run on Windows

Install 64-bit Python 3.11 or later and Node.js 22.12 or later with npm. The first setup needs internet access. From the repository root run:

~~~powershell
.\START.bat
~~~

The launcher creates the Python environment, installs dependencies, builds the React client, creates a local configuration from the example, applies migrations, and opens [the studio](http://127.0.0.1:8765). FastAPI serves both the client and API. Keep the launcher window open. Use a second terminal for shutdown:

~~~powershell
.\STOP.bat
~~~

## Try the demonstration

Create a student account, set a learning objective, and upload [BST notes](sample_data/bst-notes.md) under **Study Materials**. Start a BST diagnostic, select the notes, and explain your reasoning. Finish the lesson and both viva turns, then inspect the journal, knowledge map and planner. Use another browser profile for an educator account. The classroom page shows completed outcomes after the student joins using its invitation code. See the [two-minute demonstration script](docs/DEMO.md).

Demo mode uses a curated question bank, local passage retrieval and a deterministic scoring rubric. It performs real database writes and executes the same orchestration graph as live mode. Settings can reset the current learner's demonstration attempts and their generated tasks.

## Live Gemini configuration

Copy `.env.example` to `.env` if the launcher has not created it. Set `DEMO_MODE=false`, `LLM_PROVIDER=gemini`, `GEMINI_API_KEY` and an enabled `LLM_MODEL`. Restart the app and start a fresh session. Earlier sessions retain their original assessment mode. Obtain a key for your Google project in AI Studio. [Google's key setup guide](https://ai.google.dev/gemini-api/docs/api-key)

In live mode the server sends the question, student explanation, assessment criteria and selected excerpt to Gemini. Pydantic validates the response and the verifier checks quoted evidence against its source. A provider error leaves the saved turn available for retry. [Structured output documentation](https://ai.google.dev/gemini-api/docs/structured-output)

## Architecture

~~~mermaid
flowchart LR
 Browser[React and TypeScript] --> API[FastAPI and session authentication]
 API --> DB[(SQLAlchemy and SQLite)]
 API --> Retrieval[Document extraction and FAISS retrieval]
 Retrieval --> Graph[LangGraph learning workflow]
 Graph --> Assessment[Demo rubric or Gemini]
 Assessment --> Verification[Evidence verification]
 Verification --> Memory[Learning memory and planner]
 Memory --> DB
 DB --> Insights[Membership-scoped teacher reports]
~~~

React Router, TanStack Query, Tailwind CSS, Lucide, Framer Motion, React Flow and Recharts support the student and educator interfaces. The backend uses Alembic migrations, SQLAlchemy Core, Pydantic, pypdf, FAISS and a bounded LangGraph workflow. The original anonymous Knapsack activity remains available at [/knapsack](http://127.0.0.1:8765/knapsack).

## Manual setup

~~~powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
npm.cmd --prefix frontend ci
npm.cmd --prefix frontend run build
.\.venv\Scripts\python.exe launch.py
~~~

Copy the environment example only on first setup. On Linux or macOS, use `python3 -m venv .venv`, `.venv/bin/python`, `cp` and `npm` for the corresponding commands. For frontend development, run `npm --prefix frontend run dev` alongside the API. Vite proxies API calls to the loopback backend.

## Repository guide

- `frontend/src/` contains the public pages, account forms, study studios, calendar and educator workspace.
- `backend/` contains the REST contract, graph, models, local vector retrieval, migrations and integration tests.
- `app.py` integrates the new studio with the original exercise and serves production assets.
- `sample_data/` contains demonstration material for the two DSA topics.
- `scripts/` contains the isolated browser-test server, clean Windows setup check and optional live smoke check.

The [architecture](docs/ARCHITECTURE.md), [workflow](docs/AGENTS.md), [database](docs/DATABASE.md) and [API](docs/API.md) guides describe the contracts. For verification, scope and next steps see [testing](docs/TESTING.md), [limitations](docs/LIMITATIONS.md) and [implementation status](TASKS.md). Development contributions follow the [contributor guide](docs/CONTRIBUTING.md).

## Privacy and security

The server salts and hashes passwords with scrypt. It stores digests of high-entropy, expiring session tokens and sends the tokens in HTTP-only, SameSite cookies. Turn on secure cookies when deploying over HTTPS. Membership and ownership checks run on the server. Files are size-limited, extracted as text and indexed in the database. Uploaded code is study material and never runs. The repository ignores private databases, local settings, dependencies and runtime files.

![Educator workspace with a synthetic student's shared result](docs/screenshots/educator.png)
