# NewLook

NewLook is a full-stack AI strategy simulation platform that helps founders and product teams stress-test ideas with a virtual executive board before going to market.

## Live Demo

### [Open Live Demo: new-look-hazel.vercel.app](https://new-look-hazel.vercel.app/)

[![Live Demo](https://img.shields.io/badge/Live-Demo-2563EB?style=for-the-badge&logo=vercel&logoColor=white)](https://new-look-hazel.vercel.app/)

## Project Description

The app combines a React + Vite frontend with an Express API backend to run real-time multi-persona AI simulations. Users can sign up, sign in, store simulations, keep custom personas, and build a memory bank of strategic learnings.

## Key Features

- Real-time AI board debate with Server-Sent Events streaming.
- Interactive follow-up Q&A against simulation context.
- Risk scoring, sentiment summaries, and executive-ready report outputs.
- Per-user persistence for simulations, personas, and memory bank entries.
- Secure authentication with bcrypt password hashing and JWT sessions.
- Dual engine support: Gemini when configured, heuristic fallback when not.
- Supabase PostgreSQL persistence in production with local JSON development fallback.

## Technology Stack

- Frontend: React 19, Vite 6, Tailwind CSS 4.
- Backend: Node.js, Express, JWT, bcryptjs.
- AI: Google Gemini API (`@google/genai`) with heuristic fallback.
- Database: Supabase PostgreSQL (production).
- Deployment: Vercel.

## Run Locally

Prerequisites:

- Node.js 20+

Steps:

1. Install dependencies.

```bash
npm install
```

2. Create local env file from the example.

```bash
# macOS/Linux
cp .env.example .env.local

# Windows (PowerShell)
Copy-Item .env.example .env.local
```

3. Configure only the values you need for local development.

- Required for auth: `JWT_SECRET`
- Optional for Gemini responses: `GEMINI_API_KEY`
- Optional for Supabase-backed local testing: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`

4. Start the app.

```bash
npm run dev
```

5. Open `http://localhost:3000`.

## Validation Commands

```bash
npm run lint
npm test
npm run build
```

## Production Notes

- Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in Vercel.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code.
- Run `supabase-schema.sql` in Supabase SQL Editor before first production use.
- Keep `.env*` files out of git; `.env.example` is safe to commit.
