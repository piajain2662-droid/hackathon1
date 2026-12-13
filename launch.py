"""Start or gracefully stop this checkout's loopback application."""

import argparse
import os
import secrets
import socket
import threading
import time
import webbrowser
from pathlib import Path

import uvicorn

ROOT = Path(__file__).resolve().parent
RUNTIME = ROOT / ".runtime"
INSTANCE = RUNTIME / "instance"
STOP = RUNTIME / "stop"
HOST = "127.0.0.1"
PORT = 8767
URL = f"http://{HOST}:{PORT}"


def supervise(server, token, open_browser):
    announced = False
    while not server.should_exit:
        if STOP.exists() and STOP.read_text().strip() == token:
            server.should_exit = True
            return
        if server.started and not announced:
            print(f"EvolvEd AI is ready at {URL}", flush=True)
            if open_browser:
                webbrowser.open(URL)
            announced = True
        time.sleep(0.2)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--stop", action="store_true")
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    os.chdir(ROOT)
    if args.stop:
        if not INSTANCE.exists():
            print("No managed EvolvEd AI instance is running.")
            return
        token = INSTANCE.read_text().strip()
        STOP.write_text(token)
        for _ in range(150):
            if not INSTANCE.exists() or INSTANCE.read_text().strip() != token:
                print("EvolvEd AI stopped.")
                return
            time.sleep(0.1)
        raise SystemExit(
            "No shutdown acknowledgment. Check the original server terminal."
        )
    if not (ROOT / "frontend/dist/index.html").exists():
        raise SystemExit("Build the frontend first, or run START.bat.")
    # START.bat rebuilds before calling this script. If a previous server is
    # still alive, reuse it instead of treating its listener as a startup error.
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as probe:
        probe.settimeout(0.5)
        if probe.connect_ex((HOST, PORT)) == 0:
            if INSTANCE.exists():
                print(f"EvolvEd AI is already running at {URL}", flush=True)
                if not args.no_browser:
                    webbrowser.open(URL)
                return
            raise SystemExit(
                f"Port {PORT} is used by another application. "
                "Close it or change PORT in launch.py."
            )
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as listener:
        try:
            listener.bind((HOST, PORT))
        except OSError as exc:
            raise SystemExit(f"Port {PORT} is unavailable. {exc}")
        listener.listen()
        RUNTIME.mkdir(exist_ok=True)
        token = secrets.token_urlsafe(24)
        INSTANCE.write_text(token)
        server = uvicorn.Server(uvicorn.Config("app:app", host=HOST, port=PORT))
        threading.Thread(
            target=supervise, args=(server, token, not args.no_browser), daemon=True
        ).start()
        try:
            server.run(sockets=[listener])
        finally:
            INSTANCE.unlink(missing_ok=True)
            STOP.unlink(missing_ok=True)
        if not server.started:
            raise SystemExit("Startup failed. See the server error above.")


if __name__ == "__main__":
    main()
