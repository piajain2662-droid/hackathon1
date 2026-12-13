"""Integration tests for interactive lessons, adaptive planning and classrooms (demo mode)."""

import os
import tempfile
import unittest
from datetime import date, timedelta

TMP = tempfile.mkdtemp()
os.environ.update(
    DATABASE_URL=f"sqlite:///{TMP}/studio.sqlite3",
    EVOLVED_DB_PATH=f"{TMP}/progress.sqlite3",
    DEMO_MODE="true",
)

from fastapi.testclient import TestClient  # noqa: E402

from app import app  # noqa: E402


def register(client, email, role="student"):
    r = client.post("/api/auth/register", json={"name": email.split("@")[0], "email": email, "password": "password1", "role": role})
    assert r.status_code == 200, r.text


class Studio(unittest.TestCase):
    def test_lesson_check_finish_and_xp(self):
        with TestClient(app) as c:
            register(c, "lesson@x.io")
            r = c.post("/api/lessons", json={"goal": "Explain photosynthesis"})
            self.assertEqual(r.status_code, 200)
            lesson = r.json()
            self.assertTrue(all("answer" not in q for q in lesson["lesson"]["quiz"]))
            self.assertGreaterEqual(len(lesson["lesson"]["diagram"]["nodes"]), 3)
            res = c.post(f"/api/lessons/{lesson['id']}/check", json={"index": 0, "response": "Oxygen"}).json()
            self.assertTrue(res["correct"])
            again = c.post(f"/api/lessons/{lesson['id']}/check", json={"index": 0, "response": "Nitrogen"}).json()
            self.assertTrue(again["correct"], "a checked answer cannot be changed")
            fin = c.post(f"/api/lessons/{lesson['id']}/finish", json={"seconds": 60}).json()
            self.assertEqual(fin["score"], 1)
            self.assertEqual(fin["recommendation"]["kind"], "simplify")
            self.assertEqual(fin["plan"]["kind"], "review")
            self.assertGreater(c.get("/api/me/stats").json()["xp"], 0)

    def test_demo_rejects_unknown_topic_with_guidance(self):
        with TestClient(app) as c:
            register(c, "demo@x.io")
            r = c.post("/api/lessons", json={"goal": "Medieval tapestry dyes"})
            self.assertEqual(r.status_code, 503)
            self.assertIn("API key", r.json()["detail"])

    def test_course_schedule_failed_quiz_and_missed_days(self):
        with TestClient(app) as c:
            register(c, "course@x.io")
            course = c.post("/api/courses", json={"goal": "Python programming", "days": 30, "study_days": [0, 1, 2, 3, 4, 5, 6]}).json()
            self.assertEqual(len(course["chapters"]), 6)
            plan = c.get("/api/plan").json()
            dues = [s["due"] for s in plan["sessions"] if s["course"] == course["id"]]
            self.assertEqual(dues, sorted(dues))
            self.assertLessEqual(max(dues), course["plan"]["target_end"])
            lesson = c.post(f"/api/courses/{course['id']}/chapters/0/lesson").json()
            for i, _ in enumerate(lesson["lesson"]["quiz"]):
                c.post(f"/api/lessons/{lesson['id']}/check", json={"index": i, "response": "zzz"})
            fin = c.post(f"/api/lessons/{lesson['id']}/finish", json={}).json()
            self.assertEqual(fin["plan"]["kind"], "review")
            sessions = c.get("/api/plan").json()["sessions"]
            review = [s for s in sessions if s["kind"] == "review" and s["course"] == course["id"]]
            self.assertEqual(len(review), 1)
            self.assertEqual(review[0]["due"], (date.today() + timedelta(days=1)).isoformat())
            away = c.post("/api/plan/simulate-away", json={"days": 3}).json()
            self.assertTrue(away["events"])
            after = c.get("/api/plan").json()
            self.assertTrue(all(s["due"] >= after["today"] for s in after["sessions"] if not s["done"]))

    def test_classroom_assignment_progress(self):
        with TestClient(app) as t, TestClient(app) as s:
            register(t, "teach@x.io", "teacher")
            register(s, "pupil@x.io")
            t.post("/api/rooms", json={"name": "Science 8B"})
            room = t.get("/api/rooms").json()["rooms"][0]
            self.assertEqual(s.post("/api/rooms/join", json={"code": room["code"]}).status_code, 200)
            t.post(f"/api/rooms/{room['id']}/assignments", json={"topic": "Binary search", "due": date.today().isoformat()})
            aid = t.get("/api/rooms").json()["rooms"][0]["assignments"][0]["id"]
            lesson = s.post(f"/api/rooms/{room['id']}/assignments/{aid}/start").json()
            s.post(f"/api/lessons/{lesson['id']}/check", json={"index": 0, "response": "The list is sorted"})
            s.post(f"/api/lessons/{lesson['id']}/finish", json={})
            a = t.get("/api/rooms").json()["rooms"][0]["assignments"][0]
            self.assertEqual(a["done"], 1)
            self.assertEqual(a["status"][0]["score"], 1)
            self.assertEqual(s.post("/api/rooms", json={"name": "Study group"}).status_code, 200)


if __name__ == "__main__":
    unittest.main()


class Extras(unittest.TestCase):
    def test_profile_picture_upload_fetch_and_remove(self):
        from pathlib import Path
        from backend import studio
        studio.AVATARS = Path(TMP) / "avatars"
        png = b"\x89PNG\r\n\x1a\n" + b"0" * 64
        with TestClient(app) as c:
            register(c, "pic@x.io")
            bad = c.post("/api/me/avatar", files={"file": ("a.txt", b"hello world", "text/plain")})
            self.assertEqual(bad.status_code, 415)
            r = c.post("/api/me/avatar", files={"file": ("a.png", png, "image/png")})
            self.assertEqual(r.status_code, 200, r.text)
            me = r.json()
            self.assertTrue(me["avatar"])
            img = c.get(f"/api/avatars/{me['id']}")
            self.assertEqual(img.status_code, 200)
            self.assertEqual(img.content, png)
            gone = c.delete("/api/me/avatar").json()
            self.assertIsNone(gone["avatar"])
            self.assertEqual(c.get(f"/api/avatars/{me['id']}").status_code, 404)

    def test_sample_lessons_ship_offline_notes(self):
        with TestClient(app) as c:
            register(c, "notes@x.io")
            lesson = c.post("/api/lessons", json={"goal": "Explain photosynthesis"}).json()
            self.assertIn("## Worked", lesson["lesson"]["notes"])
            r = c.get(f"/api/lessons/{lesson['id']}/notes").json()
            self.assertEqual(r["status"], "done")

    def test_mermaid_cleanup(self):
        from backend.notes import clean_notes
        md = 'x\n```mermaid\ngraph TD\nA[30 (h=2)] --> B["Height(P)"]\nA --> e1[" "]\nstyle A fill:#fde68a\n```\n'
        out = clean_notes(md)
        self.assertIn('A["30 (h=2)"]', out)
        self.assertIn('B["Height(P)"]', out)
        self.assertIn('A ~~~ e1', out)
        self.assertIn("color:#1f2937", out)
        # A style line for a node that is no longer drawn would add a stray node.
        self.assertNotIn("n25", clean_notes('```mermaid\ngraph TD\nA --> B\nstyle n25 fill:#fde68a\n```'))

    def test_tree_labels_are_recomputed_from_the_drawing(self):
        from backend.notes import clean_notes
        md = ('```mermaid\ngraph TD\nn45["45 (h=3, bf=1)"] --> n15["15 (h=0, bf=0)"]\n'
              'n45 --> n65["65 (h=1, bf=0)"]\nn65 --> n55["55 (h=0, bf=0)"]\nn65 --> n75["75 (h=0, bf=0)"]\n```')
        out = clean_notes(md)
        self.assertIn('n45["45 (h=2, bf=-1)"]', out)
        self.assertIn('n65["65 (h=1, bf=0)"]', out)
        # Not a labelled search tree: untouched.
        flow = '```mermaid\ngraph TD\nA["Start"] --> B["h=2 check"]\n```'
        self.assertIn('B["h=2 check"]', clean_notes(flow))

    def test_worked_example_is_merged_into_the_answer(self):
        from backend.notes import EXAMPLE_MARK, PENDING, clean_notes, merge_notes
        main = f"## Overview\nx\n\n## How it works\ny\n\n{EXAMPLE_MARK}\n\n## Code\nz"
        self.assertIn(PENDING, merge_notes(main, None, waiting=True))
        done = clean_notes(merge_notes(main, "## Worked example\nsteps"))
        self.assertLess(done.index("## How it works"), done.index("## Worked example"))
        self.assertLess(done.index("## Worked example"), done.index("## Code"))
        self.assertNotIn(EXAMPLE_MARK, clean_notes(merge_notes(main, None)))
        # Marker forgotten: the example still goes before the code.
        out = merge_notes("## How it works\ny\n\n## Code\nz", "## Worked example\nsteps")
        self.assertLess(out.index("## Worked example"), out.index("## Code"))
