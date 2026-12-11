"""Exercise first-run setup and restart using only synthetic data in a temporary checkout."""

import http.cookiejar
import json
import shutil
import subprocess
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
URL = "http://127.0.0.1:8765"


def main():
    try:
        urllib.request.urlopen(URL + "/api/health", timeout=1)
    except OSError:
        pass
    else:
        raise SystemExit("Stop the local demo before running the clean-install test.")
    with tempfile.TemporaryDirectory() as tmp:
        dst = Path(tmp)
        for name in (
            "app.py",
            "learning.py",
            "launch.py",
            "alembic.ini",
            "requirements.txt",
            "START.bat",
            "STOP.bat",
            ".env.example",
        ):
            shutil.copy2(ROOT / name, dst / name)
        for directory in ("frontend", "backend"):
            shutil.copytree(
                ROOT / directory,
                dst / directory,
                ignore=shutil.ignore_patterns(
                    "node_modules", "dist", "test-results", "__pycache__"
                ),
            )
        browser = urllib.request.build_opener(
            urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar())
        )
        for run in range(2):
            proc = subprocess.Popen(
                ["cmd", "/d", "/c", "START.bat", "--no-browser"],
                cwd=tmp,
                stdin=subprocess.DEVNULL,
            )
            try:
                for _ in range(600):
                    if proc.poll() is not None:
                        raise RuntimeError("Launcher exited before readiness")
                    try:
                        with browser.open(URL + "/api/health", timeout=1) as r:
                            if r.status == 200:
                                break
                    except OSError:
                        time.sleep(1)
                else:
                    raise TimeoutError("Server readiness timed out")
                if run == 0:
                    req = urllib.request.Request(
                        URL + "/api/auth/register",
                        headers={"Content-Type": "application/json"},
                        data=json.dumps(
                            {
                                "email": "setup@example.test",
                                "name": "Setup Check",
                                "password": "only-in-test",
                                "role": "student",
                            }
                        ).encode(),
                    )
                    with browser.open(req) as r:
                        assert r.status == 200
                with browser.open(URL + "/api/auth/me") as r:
                    assert json.load(r)["name"] == "Setup Check"
                with browser.open(URL) as r:
                    assert b'id="root"' in r.read()
            finally:
                if (dst / ".runtime/instance").exists():
                    subprocess.run(["cmd", "/d", "/c", "STOP.bat"], cwd=tmp, check=True)
                proc.wait(timeout=30)
        print(
            "PASS: clean install, migration, frontend, register, restart persistence and scoped shutdown."
        )


if __name__ == "__main__":
    main()
