# Implementation status

## Delivered and verified

- Preserved the original Knapsack demo and added the integrated React/FastAPI studio.
- Added expiring opaque sessions, student and teacher roles, onboarding, ownership checks and SQLite migrations.
- Added document upload, chunk embedding, scoped FAISS retrieval and source snapshots.
- Connected diagnosis, bounded clarification, teaching, comprehension, adaptive viva, evidence verification, memory and planning through a persistent LangGraph journey.
- Added two teaching methods, per-topic comparisons, delayed recall and separate practice feedback.
- Added the student dashboard, interactive map, journal, reflection notes, planner views and reminders.
- Added classroom membership, scoped outcomes, assignment setup, shared materials, educator review and report export.
- Added evidence-linked viva rubric breakdowns and outcome-only classroom summaries. Coverage includes four backend integration tests, three rubric regressions, three browser scenarios and Windows startup, shutdown and restart persistence. Details appear in docs/TESTING.md.
- Added source examples, actual application screenshots, local configuration, launch scripts, license, API documentation and the presentation script.

## Decisions

The P0 journey uses one subject and two DSA topics. SQLite stores uploaded text and embeddings alongside learning records. In-memory FAISS indexes are scoped to a selected document. Opaque sessions use per-login cryptographic randomness. The launcher serves the built frontend and API in one process. The public UI uses local fonts and a repository-native botanical illustration.

## Verification still requiring external resources

- Run the synthetic live-provider smoke check with a locally configured Gemini key and enabled model.
- Exercise optional speech features on a microphone-equipped device.
- Test a PostgreSQL instance before claiming deployment support.

## Remaining enhancements

Expand the curriculum and rubric validation, support richer educator scoring and assignment configuration, introduce drag-and-drop rescheduling, and add institutional identity and production operations. See docs/LIMITATIONS.md for scope and docs/DEMO.md for the complete hackathon demonstration.
