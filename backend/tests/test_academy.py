import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

TEMP = tempfile.TemporaryDirectory()
os.environ.update(
    DATABASE_URL="sqlite:///" + str(Path(TEMP.name) / "test.sqlite3"),
    EVOLVED_DB_PATH=str(Path(TEMP.name) / "legacy.sqlite3"),
    DEMO_MODE="true",
    LLM_PROVIDER="gemini",
)
from datetime import UTC, date, timedelta

from fastapi.testclient import TestClient

from app import app
from backend.store import engine
from backend.workflow import evaluate, verify
from backend.api import CourseChapterLesson, CourseOutline, CourseQuizQuestion


class Academy(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)
        self.client.__enter__()

    def tearDown(self):
        self.client.__exit__(None, None, None)

    def account(self, name, role="student"):
        self.client.cookies.clear()
        response = self.client.post(
            "/api/auth/register",
            json={
                "email": name + "@example.test",
                "name": name,
                "password": "example-pass",
                "role": role,
            },
        )
        self.assertEqual(response.status_code, 200, response.text)
        return self.client.cookies.get("academy")

    def use(self, key):
        self.client.cookies.clear()
        self.client.cookies.set("academy", key)

    def test_journey(self):
        c = self.client
        self.assertEqual(c.get("/api/workspace").status_code, 401)
        t = self.account("educator", "teacher")
        c.post("/api/classrooms", json={"text": "DSA"})
        room = c.get("/api/workspace").json()["classes"][0]
        self.assertEqual(c.post("/api/runs", json={"topic": "bst"}).status_code, 403)
        s = self.account("learner")
        self.assertEqual(
            c.put("/api/profile", json={"level": "Undergraduate", "program": "Computer Science", "semester": "6"}).status_code,
            200,
        )
        created_room = c.post("/api/classrooms", json={"text": "My DSA group"})
        self.assertEqual(created_room.status_code, 200, created_room.text)
        self.assertTrue(
            any(room["is_owner"] for room in c.get("/api/workspace").json()["classes"])
        )

        def upload(name):
            return c.post(
                "/api/documents",
                data={"topic": "bst"},
                files={
                    "file": (
                        name,
                        b"The inorder successor is the minimum in the right subtree.",
                    )
                },
            )

        self.assertEqual(upload("notes.exe").status_code, 415)
        doc = upload("notes.md").json()["id"]
        self.account("outsider")
        self.assertEqual(c.get(f"/api/documents/{doc}").status_code, 404)
        self.assertEqual(
            c.post("/api/runs", json={"topic": "bst", "document": doc}).status_code, 404
        )
        self.use(s)
        r = c.post("/api/runs", json={"topic": "bst", "document": doc}).json()
        self.assertIn("minimum", r["source"]["passage"])
        url = f"/api/runs/{r['id']}/answer"
        for i, (a, stage) in enumerate(
            [
                ("I can choose any larger node", "check"),
                ("47 is the minimum on the right", "viva"),
                ("29 is the smallest key on the right", "followup"),
                (
                    "Remove the original successor and promote its right child",
                    "complete",
                ),
            ]
        ):
            body = {"answer": a, "version": i, "method": "visual"}
            res = c.post(url, json=body)
            self.assertEqual(res.status_code, 200, res.text)
            r = res.json()
            self.assertEqual(r["stage"], stage)
            self.assertEqual(c.post(url, json=body).status_code, 409)
        self.assertEqual(r["recommendation"], "Spaced revision")
        self.assertEqual(r["history"][0]["mark"]["result"], "review")
        w = c.get("/api/workspace").json()
        self.assertEqual(len(w["tasks"]), 1)
        self.assertEqual(
            c.post("/api/runs", json={"topic": "bst"}).json()["method"], "steps"
        )
        self.use(t)
        self.assertEqual(c.get("/api/workspace").json()["classes"][0]["reports"], [])
        self.use(s)
        c.post("/api/classrooms/join", json={"text": room["code"]})
        self.use(t)
        reports = c.get("/api/workspace").json()["classes"][0]["reports"]
        self.assertEqual(len(reports), 1)
        self.assertNotIn("answer", str(reports))
        self.use(s)
        c.delete(f"/api/classrooms/{room['id']}/membership")
        self.use(t)
        self.assertEqual(c.get("/api/workspace").json()["classes"][0]["reports"], [])
        self.use(s)
        c.post("/api/auth/logout")
        self.assertEqual(c.get("/api/auth/me").status_code, 401)
        self.assertEqual(
            c.post(
                "/api/auth/login",
                json={"email": "learner@example.test", "password": "example-pass"},
            ).status_code,
            200,
        )
        engine.dispose()
        self.assertEqual(len(c.get("/api/workspace").json()["runs"]), 2)
        c.delete("/api/account")
        self.assertEqual(c.get("/api/workspace").status_code, 401)

    def test_provider(self):
        state = {
            "topic": "bst",
            "stage": "viva",
            "mode": "gemini",
            "question": "Which node?",
            "answer": "The smallest node on the right.",
            "source": {},
        }
        with (
            patch.dict(os.environ, {"GEMINI_API_KEY": "mock-key"}),
            patch("backend.workflow.httpx.post") as post,
        ):
            post.return_value.json.return_value = {
                "candidates": [
                    {
                        "content": {
                            "parts": [
                                {
                                    "text": '{"result":"supported","evidence":"smallest node","feedback":"Correct reasoning","followup":"Why?"}'
                                }
                            ]
                        }
                    }
                ]
            }
            marked = evaluate(state)
            self.assertEqual(verify({**state, **marked})["mark"]["result"], "supported")
            marked["mark"]["evidence"] = "missing quote"
            self.assertEqual(verify({**state, **marked})["mark"]["result"], "uncertain")
            post.return_value.json.return_value = {}
            from fastapi import HTTPException

            with self.assertRaises(HTTPException):
                evaluate(state)

    def test_provider_error_is_actionable_and_redacts_key(self):
        import httpx
        from backend.workflow import Mark, generate
        from fastapi import HTTPException

        key = "test-only-gemini-secret"
        request = httpx.Request("POST", "https://generativelanguage.googleapis.com/test")
        response = httpx.Response(
            403,
            request=request,
            json={"error": {"message": f"Access denied for key {key}"}},
        )
        failure = httpx.HTTPStatusError("forbidden", request=request, response=response)
        with (
            patch.dict(
                os.environ,
                {"DEMO_MODE": "false", "GEMINI_API_KEY": key, "LLM_MODEL": "gemini-3.5-flash-lite"},
            ),
            patch("backend.workflow.httpx.post") as post,
        ):
            post.return_value.raise_for_status.side_effect = failure
            with self.assertRaises(HTTPException) as caught:
                generate("test", {}, Mark)
        self.assertIn("rejected the API key", caught.exception.detail)
        self.assertNotIn(key, caught.exception.detail)

    def test_open_topic_tutor_requires_live_mode_and_adapts_challenge(self):
        from backend.api import TutorFeedback, TutorLesson

        c = self.client
        self.account("open-tutor")
        request = {
            "goal": "The solar system",
            "kind": "course",
            "learner_level": "Beginner",
            "age_group": "child",
            "language": "English",
        }
        self.assertEqual(c.post("/api/tutor/teach", json=request).status_code, 503)
        lesson = TutorLesson(
            title="Our solar system",
            summary="A first tour of the Sun and its planets.",
            explanation="The solar system is a star and the objects that travel around it, held together by gravity.",
            analogy="Think of gravity as an invisible pull that keeps the planets in their paths.",
            example="Earth travels around the Sun once each year.",
            visual_guide="Sun at the center → inner planets → outer planets.",
            concept_map=["Sun", "gravity", "planets"],
            question="What keeps Earth moving around the Sun?",
            rubric="Explain that gravity attracts Earth toward the Sun while its motion keeps it in orbit.",
        )
        with (
            patch.dict(os.environ, {"DEMO_MODE": "false"}),
            patch("backend.api.generate", return_value=lesson) as generated,
        ):
            taught = c.post("/api/tutor/teach", json=request)
            self.assertEqual(taught.status_code, 200, taught.text)
            self.assertEqual(taught.json()["lesson"]["title"], "Our solar system")
            self.assertEqual(generated.call_args.args[1]["goal"], "The solar system")

            generated.return_value = TutorFeedback(
                result="supported",
                evidence="Gravity keeps it moving",
                feedback="You identified gravity. Add how Earth's forward motion shapes its orbit.",
                next_question="How could you model one orbit with a ball and string?",
                focus="Apply the idea to a physical model.",
            )
            response = c.post(
                "/api/tutor/answer",
                json={
                    "goal": "The solar system",
                    "question": lesson.question,
                    "rubric": lesson.rubric,
                    "answer": "Gravity keeps it moving around the Sun.",
                    "learner_level": "Beginner",
                    "difficulty": 1,
                    "previous_result": "first",
                    "active_seconds": 24,
                    "confidence": 4,
                },
            )
            self.assertEqual(response.status_code, 200, response.text)
            self.assertEqual(response.json()["difficulty"], 2)

            generated.return_value = TutorFeedback(
                result="supported",
                evidence="not in answer",
                feedback="This should be replaced by the evidence check.",
                next_question="What happens next?",
                focus="Explain the idea.",
            )
            response = c.post(
                "/api/tutor/answer",
                json={
                    "goal": "The solar system",
                    "question": lesson.question,
                    "rubric": lesson.rubric,
                    "answer": "I am not sure yet.",
                    "learner_level": "Beginner",
                    "difficulty": 3,
                    "confidence": 2,
                },
            )
            self.assertEqual(response.status_code, 200, response.text)
            self.assertEqual(response.json()["result"], "uncertain")
            self.assertEqual(response.json()["difficulty"], 2)
            self.assertEqual(response.json()["planner_task"]["action"], "scheduled")
            self.assertEqual(len(c.get("/api/workspace").json()["tasks"]), 1)

            generated.return_value = TutorFeedback(
                result="supported",
                evidence="Gravity keeps Earth in orbit",
                feedback="You can now explain the idea clearly.",
                next_question="What changes if the Sun's gravity were weaker?",
                focus="Transfer the idea to a new condition.",
            )
            response = c.post(
                "/api/tutor/answer",
                json={
                    "goal": "The solar system",
                    "question": lesson.question,
                    "rubric": lesson.rubric,
                    "answer": "Gravity keeps Earth in orbit around the Sun.",
                    "learner_level": "Beginner",
                    "difficulty": 2,
                    "previous_result": "supported",
                    "confidence": 4,
                },
            )
            self.assertEqual(response.status_code, 200, response.text)
            self.assertEqual(response.json()["planner_task"]["action"], "completed")
            self.assertEqual(c.get("/api/workspace").json()["tasks"][0]["done"], 1)

    def test_recovery(self):
        c = self.client
        self.account("recovery")
        r = c.post("/api/runs", json={"topic": "search"}).json()
        for i in range(5):
            res = c.post(
                f"/api/runs/{r['id']}/answer",
                json={"version": i, "method": "steps", "answer": "I am not sure"},
            )
            self.assertEqual(res.status_code, 200, res.text)
        self.assertEqual(res.json()["recommendation"], "Recovery practice")
        task = c.get("/api/workspace").json()["tasks"][0]
        self.assertIn("Recovery", task["title"])
        endpoint = f"/api/tasks/{task['id']}/recall"
        self.assertEqual(
            c.post(endpoint, json={"answer": "I am not sure"}).status_code, 409
        )
        from datetime import datetime, timedelta

        with patch("backend.api.datetime", wraps=datetime) as clock:
            clock.now.return_value = datetime.now(UTC) + timedelta(days=2)
            self.assertEqual(
                c.post(
                    endpoint, json={"answer": "Search left due to sorted ordering."}
                ).json()["mark"]["result"],
                "supported",
            )
            self.assertEqual(
                c.post(endpoint, json={"answer": "A repeat"}).status_code, 409
            )
        c.post(
            "/api/tasks", json={"title": "Keep this manual task", "due": "2027-02-01"}
        )
        c.delete("/api/demo/history")
        workspace = c.get("/api/workspace").json()
        self.assertEqual(workspace["runs"], [])
        self.assertEqual(
            [t["title"] for t in workspace["tasks"]], ["Keep this manual task"]
        )

    def test_assignments(self):
        c = self.client
        educator = self.account("mentor", "teacher")
        c.post("/api/classrooms", json={"text": "Trees"})
        room = c.get("/api/workspace").json()["classes"][0]
        material = c.post(
            "/api/documents",
            data={"topic": "bst"},
            files={
                "file": (
                    "rubric.md",
                    b"The smallest key in the right subtree is the successor.",
                )
            },
        ).json()["id"]
        config = {
            "topic": "bst",
            "objective": "Explain the successor",
            "due": "2027-01-15",
            "rubric": "Explain the minimum ordering rule.",
            "document": material,
        }
        url = f"/api/classrooms/{room['id']}/assignments"
        self.assertEqual(c.post(url, json=config).status_code, 200)
        aid = c.get("/api/workspace").json()["classes"][0]["assignments"][0]["id"]
        self.account("second-educator", "teacher")
        self.assertEqual(c.post(url, json=config).status_code, 404)
        learner = self.account("class-member")
        start = {"topic": "bst", "assignment": aid}
        self.assertEqual(c.post("/api/runs", json=start).status_code, 404)
        c.post("/api/classrooms/join", json={"text": room["code"]})
        r = c.post("/api/runs", json=start).json()
        self.assertEqual(r["source"]["name"], "rubric.md")
        for i in range(4):
            response = c.post(
                f"/api/runs/{r['id']}/answer",
                json={
                    "version": i,
                    "method": "steps",
                    "answer": "I need another example.",
                },
            )
            self.assertEqual(response.status_code, 200, response.text)
        self.use(educator)
        decision = {
            "decision": "Reassessment requested",
            "feedback": "Walk left from the right child.",
        }
        url = f"/api/classrooms/{room['id']}/reviews/{r['id']}"
        self.assertEqual(c.put(url, json=decision).status_code, 200)
        self.use(learner)
        self.assertEqual(
            c.get("/api/workspace").json()["classes"][0]["feedback"][0]["feedback"],
            decision["feedback"],
        )
        c.delete(f"/api/classrooms/{room['id']}/membership")
        self.use(educator)
        self.assertEqual(c.put(url, json=decision).status_code, 404)
