# Architecture

One loopback FastAPI process serves a compiled React application and same-origin REST endpoints. Hash routes allow refreshes and deep links without server-side path rewrites. The original Knapsack exercise keeps its separate SQLite database and browser session contract.

The session cookie resolves to an account on each private request. A workspace projection returns owned attempts, tasks, materials and classroom memberships. Educators receive a separate projection with consented summaries. The client renders answers and excerpts as escaped React text.

A learning attempt stores its topic, source snapshot, strategy, stage, rubric, assessment mode, evidence and transcript. An answer includes the expected version. A successful compare-and-swap update persists the graph output and any generated study task in the same transaction. Repeated or stale submissions receive HTTP 409.

The upload endpoint accepts text-based PDFs, UTF-8 notes and selected source formats up to 2 MB. It extracts overlapping chunks and stores normalized 2,048-component feature-hash embeddings for words and bigrams. A FAISS inner-product index is constructed over the selected document for each retrieval. This local lexical embedding avoids a model download and has limited synonym coverage. A matching source is snapshotted on the attempt. A live source-based diagnostic must quote a verifiable passage.

Planner dates consider the outcome, upcoming exam, available weekly hours and preferred session length. Editing a task changes only that task. Delayed recall unlocks 24 hours after completion. It updates strategy evidence and may reschedule a recovery activity.

The default database is SQLite. SQLAlchemy accepts a configured database URL. A PostgreSQL deployment requires an appropriate driver and integration testing. The Windows launcher serves the production frontend through FastAPI, so a separate Node server is needed only during frontend development.
