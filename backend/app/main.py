import logging
import os
from pathlib import Path

import anthropic
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .chat import stream_answer
from .content import load_profile

app = FastAPI(title="Portfolio API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(","),
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class ChatMessage(BaseModel):
    role: str = Field(pattern="^(user|assistant)$")
    content: str = Field(min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=40)


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/api/profile")
def profile() -> dict:
    return load_profile()


@app.get("/api/projects")
def projects(featured: bool | None = None) -> list[dict]:
    items = load_profile().get("projects", [])
    if featured is not None:
        items = [p for p in items if p.get("featured", False) == featured]
    return items


@app.post("/api/chat")
async def chat(req: ChatRequest) -> StreamingResponse:
    if req.messages[-1].role != "user":
        raise HTTPException(400, "The last message must be from the user.")
    messages = [m.model_dump() for m in req.messages]

    async def body():
        if not os.getenv("ANTHROPIC_API_KEY"):
            yield "The assistant is not configured yet (missing API key)."
            return
        try:
            async for chunk in stream_answer(messages):
                yield chunk
        except anthropic.AuthenticationError:
            yield "The assistant's API key was rejected."
        except anthropic.RateLimitError:
            yield "The assistant is busy right now. Please try again in a minute."
        except Exception:
            logging.getLogger("portfolio").exception("chat failed")
            yield "Something went wrong reaching the assistant. Please try again."

    return StreamingResponse(body(), media_type="text/plain; charset=utf-8")


# Serve the built Next.js site (frontend/out) when it exists. Mounted last so /api/* wins.
STATIC_DIR = Path(os.getenv("STATIC_DIR", Path(__file__).resolve().parents[2] / "frontend" / "out"))
if STATIC_DIR.is_dir():
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="site")
