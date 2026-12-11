# REST API

While the app runs, use [interactive Swagger documentation](http://127.0.0.1:8765/docs) for exact payload schemas and [OpenAPI JSON](http://127.0.0.1:8765/openapi.json) for client generation. All paths below use the `/api` prefix.

- **Authentication** — POST `/auth/register`, `/auth/login`, `/auth/logout`. GET `/auth/me`. DELETE `/account`.
- **Workspace** — GET `/workspace` returns a role-specific projection. PUT `/profile` saves availability and objectives.
- **Materials** — POST multipart `/documents` with `topic` and `file`. GET `/documents/{id}?q=...` searches the document. Omit the query to preview it. DELETE removes the material.
- **Learning** — POST `/runs` with topic and optional document or assignment. POST `/runs/{id}/answer` with answer, method and expected version. POST `/runs/{id}/challenge` records a learner correction. POST `/runs/{id}/practice` returns formative feedback in practice mode.
- **Revision** — POST `/tasks`, PUT `/tasks/{id}`, POST `/tasks/{id}/recall`. DELETE `/demo/history` resets the account's demonstration attempts.
- **Classrooms** — POST `/classrooms` creates a room. POST `/classrooms/join` accepts its code in the text field. DELETE `/classrooms/{id}/membership` revokes access.
- **Educator assessment** — POST `/classrooms/{id}/assignments` sets the objective, topic, rubric, due date and optional owned document. PUT `/classrooms/{cid}/reviews/{rid}` stores a decision and learner-visible feedback.

HTTP 401 requires login, 403 indicates role or mode restrictions, and 404 also covers unavailable owned resources. Stale submissions return 409. Unsupported formats use 415, validation errors 422, and usage limits 429. A live provider failure returns 503. The server never substitutes a demo judgment for a failed live call.
