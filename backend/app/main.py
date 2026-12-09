import os

import anthropic
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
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
        try:
            async for chunk in stream_answer(messages):
                yield chunk
        except (anthropic.AuthenticationError, TypeError):
            # TypeError: the SDK found no credentials at all
            yield "The assistant is not configured yet (missing API key)."
        except anthropic.RateLimitError:
            yield "The assistant is busy right now. Please try again in a minute."
        except anthropic.APIError:
            yield "Something went wrong reaching the assistant. Please try again."

    return StreamingResponse(body(), media_type="text/plain; charset=utf-8")
