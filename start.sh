#!/usr/bin/env bash
# macOS / Linux launcher (Windows users: double-click START.bat)
set -e
cd "$(dirname "$0")"
[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip install -q -r requirements.txt
(cd frontend && npm ci --silent && npm run build)
[ -f .env ] || cp .env.example .env
exec .venv/bin/python launch.py "$@"
