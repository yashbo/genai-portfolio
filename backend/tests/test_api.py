from fastapi.testclient import TestClient

from app import chat as chat_module
from app.main import app

client = TestClient(app)


def test_health():
    assert client.get("/api/health").json() == {"status": "ok"}


def test_profile_has_projects():
    data = client.get("/api/profile").json()
    assert data["name"]
    assert len(data["projects"]) > 0


def test_featured_filter():
    items = client.get("/api/projects", params={"featured": True}).json()
    assert items and all(p["featured"] for p in items)


def test_chat_rejects_assistant_last():
    r = client.post("/api/chat", json={"messages": [{"role": "assistant", "content": "hi"}]})
    assert r.status_code == 400


def test_chat_streams(monkeypatch):
    monkeypatch.setenv("ANTHROPIC_API_KEY", "test-key")
    async def fake_stream(messages):
        assert messages[-1]["content"] == "What do you build?"
        yield "Web apps "
        yield "and GenAI tools."

    monkeypatch.setattr("app.main.stream_answer", fake_stream)
    r = client.post("/api/chat", json={"messages": [{"role": "user", "content": "What do you build?"}]})
    assert r.status_code == 200
    assert r.text == "Web apps and GenAI tools."


def test_system_prompt_caches_profile():
    blocks = chat_module.system_prompt()
    assert blocks[-1]["cache_control"] == {"type": "ephemeral"}
    assert "<profile>" in blocks[-1]["text"]


def test_chat_without_key(monkeypatch):
    monkeypatch.delenv("ANTHROPIC_API_KEY", raising=False)
    r = client.post("/api/chat", json={"messages": [{"role": "user", "content": "hi"}]})
    assert "missing API key" in r.text
