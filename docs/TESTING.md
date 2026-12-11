# Verification report

## Results

Four backend integration tests and three Playwright browser scenarios passed on Windows using Python 3.14, Node 24 and Microsoft Edge. The TypeScript production build, unused-local check and Python Ruff check passed. Browser screenshots in this directory's screenshots folder use isolated synthetic accounts.

A separate clean-install test copied the source into a temporary directory with no virtual environment, npm dependencies, database or environment file. START.bat installed the dependencies, built the frontend, applied migrations and served the application. The test registered a synthetic user, stopped the server with STOP.bat, restarted it and authenticated with the existing cookie. Both shutdowns completed successfully.

## Tested behavior

- **Accounts and privacy.** Registration, login/logout, session restoration, profile save, role enforcement, ownership checks, account deletion, opt-in classroom sharing and revocation.
- **Learning journey.** A student uploaded BST notes, selected the source, submitted diagnostic evidence, completed a lesson check and two viva turns, reopened the report and found the scheduled revision. Backend checks also covered insufficient evidence, recovery routing, strategy exploration and stale submission rejection.
- **Verification and retrieval.** Scoped retrieval returned a matching note. Invalid file extensions were rejected. Mocked Gemini outputs tested schema parsing, source-evidence checks and malformed response handling.
- **Retention and planning.** Delayed recall rejected an early submission and accepted one after a simulated two-day interval. Browser tests covered adding a manual task, changing its title, marking it complete and navigating the calendar. A demo reset preserved the manual task and private journal reflection.
- **Educators.** The browser test saw a student's completed outcome after joining the class. Server tests covered assigned materials, teacher criteria, restricted assignment access, educator decisions, student-visible feedback and revoked access.
- **Interface.** The browser suite exercised the landing page, public navigation, form validation, pending login state, incorrect password feedback, practice hints and retries, desktop and mobile navigation and the knowledge map. The main learning journey completed without an uncaught page error.

## Run locally

From the project root, after initial installation:

~~~powershell
.\.venv\Scripts\python.exe -m unittest discover -s backend/tests -v
npm.cmd --prefix frontend run build
Push-Location frontend
npm.cmd run test:e2e
Pop-Location
~~~

The browser suite starts an isolated server on port 8876 and creates a temporary database. Install Microsoft Edge on Windows. On other systems install the Playwright Chromium browser first. The main app uses a separate database and port.

To repeat clean Windows setup verification, stop the port 8765 demo and run:

~~~powershell
.\.venv\Scripts\python.exe scripts/check_windows_setup.py
~~~

## Implemented with limited verification

The Gemini adapter, grounded question generator and generated lesson and follow-up path are implemented. A real provider request requires a valid key and enabled model. No live-provider result was obtained during this run. Configure the key locally, then use the synthetic smoke check:

~~~powershell
.\.venv\Scripts\python.exe -m scripts.live_smoke
~~~

Microphone dictation and audio playback depend on browser support and permissions. The text-based workflow was tested. PDF extraction, optional source-file formats and cross-platform launch commands have less coverage than the Markdown/Windows journey. PostgreSQL deployment remains unverified.

## Demonstration-only behavior

The no-key evaluator uses a small phrase-based rubric. The feedback, reports, graph transitions and planner writes are produced from actual submissions. The original separate Knapsack educator page contains explicitly labeled sample classroom data. The main educator workspace reads joined students' stored assessment summaries.

See [limitations](LIMITATIONS.md) for interpretation, deployment and curriculum constraints.
