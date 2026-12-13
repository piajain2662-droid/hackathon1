"""EvolvEd AI: FastAPI entry point. Serves the API and the built React app."""

import os
from contextlib import asynccontextmanager
from pathlib import Path

from alembic import command
from alembic.config import Config
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.api import router
from backend.store import engine
from backend.studio import router as studio_router

ROOT = Path(__file__).resolve().parent


@asynccontextmanager
async def lifespan(_app):
    (ROOT / "data").mkdir(exist_ok=True)
    config = Config(str(ROOT / "alembic.ini"))
    config.set_main_option("script_location", str(ROOT / "backend" / "migrations"))
    command.upgrade(config, "head")
    yield
    engine.dispose()


app = FastAPI(title="EvolvEd AI", lifespan=lifespan)
app.include_router(studio_router)
app.include_router(router)

origins = os.getenv("ALLOWED_ORIGINS", "")
if origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins.split(","),
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE"],
        allow_headers=["Content-Type"],
    )

app.mount("/assets", StaticFiles(directory=ROOT / "frontend/dist/assets", check_dir=False), name="assets")


@app.get("/", include_in_schema=False)
def home():
    # no-cache: after an update the browser picks up the new build instead of an old bundle.
    return FileResponse(ROOT / "frontend/dist/index.html", headers={"Cache-Control": "no-cache"})


@app.get("/api/health")
def health():
    return {"status": "ok"}
