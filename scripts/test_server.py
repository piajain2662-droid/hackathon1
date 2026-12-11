"""Isolated local browser-test server. Run from the repository root."""

import os
import sys
import tempfile
from pathlib import Path

import uvicorn

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as folder:
        os.environ.update(
            DATABASE_URL="sqlite:///" + str(Path(folder) / "academy.sqlite3"),
            EVOLVED_DB_PATH=str(Path(folder) / "legacy.sqlite3"),
            DEMO_MODE="true",
        )
        uvicorn.run("app:app", host="127.0.0.1", port=8876)
