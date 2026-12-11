# Database

The default database lives at `data/academy.sqlite3`. The original Knapsack store remains at `data/progress.sqlite3`. Run the application to apply migrations, or run `.venv\Scripts\python.exe -m alembic upgrade head` from the root after creating the data directory.

- **accounts and tokens** hold role, profile JSON, salted password hashes and expiring opaque-token digests.
- **materials and passages** hold owned source metadata, extracted text and binary float vectors.
- **attempts** hold versioned graph snapshots and chronological question/answer evidence. Distinct attempts preserve strategy comparisons.
- **tasks** contain due date, duration, reason and completion state. Generated tasks refer to their originating attempt.
- **classrooms and memberships** define the educator and current sharing authorization.
- **assignments and teacher_reviews** record learning objectives, criteria, optional teacher-owned references and educator decisions.

SQLite foreign keys are enabled on every connection. Removing an account cascades through its data. Removing a material removes its indexed passages. Existing attempts preserve the source excerpt used in the assessment. Leaving a classroom immediately removes educator access to that student's shared outcomes. An educator export is a separate downloaded file.

The demonstration reset deletes only the signed-in learner's demo-mode attempts and linked records. Manual tasks, materials, profile, classroom membership, live-mode attempts and other accounts survive.
