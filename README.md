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

## Deploying (one free Render service)

The `Dockerfile` builds the Next.js site as static files and serves it from FastAPI, so the site and API share one URL and need no CORS setup.

1. Sign in at [render.com](https://render.com) with GitHub and give Render access to this repo.
2. Open https://render.com/deploy?repo=https://github.com/yashbo/genai-portfolio (or **New > Blueprint** and pick this repo). Render reads `render.yaml`.
3. Paste your `ANTHROPIC_API_KEY` when asked, then **Deploy**.

Every push to `main` redeploys. The free plan sleeps after 15 minutes idle, so the first visit after that takes about a minute.

Local dev: run `uvicorn` on :8000 and `npm run dev` on :3000 with `NEXT_PUBLIC_API_URL=http://localhost:8000`.
