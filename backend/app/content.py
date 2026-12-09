"""Loads the portfolio content that both the API and the AI assistant use."""

import json
from functools import lru_cache
from pathlib import Path

DATA_FILE = Path(__file__).resolve().parent.parent / "data" / "profile.json"


@lru_cache
def load_profile() -> dict:
    with DATA_FILE.open(encoding="utf-8") as f:
        return json.load(f)


def profile_as_context() -> str:
    """The profile serialized for the assistant's system prompt (stable, so it caches)."""
    return json.dumps(load_profile(), indent=2, sort_keys=True, ensure_ascii=False)
