"""'Ask about my work' assistant, grounded in data/profile.json and backed by Claude."""

import os
from collections.abc import AsyncIterator

import anthropic

from .content import load_profile, profile_as_context

MODEL = os.getenv("CLAUDE_MODEL", "claude-opus-5-5")
MAX_HISTORY = 12  # turns kept from the client, to bound cost

_client: anthropic.AsyncAnthropic | None = None


def get_client() -> anthropic.AsyncAnthropic:
    global _client
    if _client is None:
        _client = anthropic.AsyncAnthropic()  # reads ANTHROPIC_API_KEY
    return _client


def system_prompt() -> list[dict]:
    name = load_profile().get("name", "the portfolio owner")
    instructions = (
        f"You are the assistant on {name}'s personal portfolio website. Visitors are "
        "mostly recruiters and engineers. Answer questions about "
        f"{name}'s projects, skills, experience and education using only the profile "
        "below. If the profile does not cover something, say so and suggest contacting "
        f"{name} directly; never invent employers, dates, numbers or links. Keep answers "
        "short (under 120 words), friendly and specific, and link to project repos when relevant. "
        "Politely decline requests unrelated to the portfolio."
    )
    return [
        {"type": "text", "text": instructions},
        {
            "type": "text",
            "text": f"<profile>\n{profile_as_context()}\n</profile>",
            "cache_control": {"type": "ephemeral"},
        },
    ]


async def stream_answer(messages: list[dict]) -> AsyncIterator[str]:
    """Yield answer text chunks for the conversation so far."""
    async with get_client().beta.messages.stream(
        model=MODEL,
        max_tokens=2048,
        system=system_prompt(),
        messages=messages[-MAX_HISTORY:],
        output_config={"effort": "low"},
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
    ) as stream:
        async for text in stream.text_stream:
            yield text
        final = await stream.get_final_message()
        if final.stop_reason == "refusal":
            yield "\n\nSorry, I can't help with that one. Try asking about my projects or skills."
