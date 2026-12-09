# genai-portfolio

Personal portfolio website: web dev + GenAI showcase. Visitors can browse projects, experience and skills, and ask an AI assistant about the work. The assistant is grounded only in the portfolio content.

## Stack

| Part | Tech |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4 |
| Backend | Python, FastAPI |
| AI assistant | Claude (`claude-opus-5-5`) via the Anthropic Python SDK, streamed to the browser |
| Content | `backend/data/profile.json`, the single source of truth |

```
backend/   FastAPI app: /api/profile, /api/projects, /api/chat
frontend/  Next.js site + chat widget
```

## Run locally

Backend:

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env   # add ANTHROPIC_API_KEY
uvicorn app.main:app --reload --port 8000
pytest
```

Frontend:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev            # http://localhost:3000
```

## Editing content

Everything on the page and everything the assistant knows comes from `backend/data/profile.json`. Edit it and both update.

## How the assistant works

`/api/chat` sends the visitor's conversation to Claude with the profile JSON in the system prompt (prompt-cached, so repeat questions are cheap), at low effort for fast replies, and streams the answer back as plain text. It is told to answer only from the profile and not to invent facts.

## Deploying

- Frontend: Vercel (set `NEXT_PUBLIC_API_URL`).
- Backend: Render, Railway or Fly.io (set `ANTHROPIC_API_KEY` and `ALLOWED_ORIGINS` to the frontend URL).
