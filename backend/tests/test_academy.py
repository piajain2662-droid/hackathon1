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
)
from datetime import UTC

from fastapi.testclient import TestClient

from app import app
from backend.store import engine
from backend.workflow import evaluate, verify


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
            c.put("/api/profile", json={"objective": "Explain deletion"}).status_code,
            200,
        )
        self.assertEqual(
            c.post("/api/classrooms", json={"text": "DSA"}).status_code, 403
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
