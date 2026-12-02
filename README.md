# NewLook

## AI Strategy Simulation Platform

NewLook is a full-stack, real-time AI strategy simulation platform with authentication, persistent per-user workspaces, live multi-persona board debates (SSE streaming), interactive follow-up Q&A, market sentiment modeling, executive report exports (Markdown & JSON), custom board agents, and an organizational Memory Bank.

## Features

- **Real-Time AI Board Debate**: Watch CFO, Competitor CEO, Target Customer, CTO, Marketing Lead, Compliance Auditor, and custom agents critique your proposal live via Server-Sent Events (`/api/simulate-stream`).
- **Interactive Follow-Up Q&A**: Challenge specific board members or ask follow-up questions directly in the debate stream (`/api/followup`).
- **Market Sentiment & Executive Risk Reports**: Dynamic donut charts, risk breakdown matrices, top risk alerts, and downloadable `.md` executive briefs and `.json` reports.
- **Persistent Memory Bank & Custom Agents**: Key strategic learnings from completed simulations are stored in the Memory Bank (`/api/memory`) and fed into future evaluations, alongside custom per-user board personas (`/api/personas`).
- **Dual AI Engine**: Uses Google Gemini (`gemini-2.5-flash` / `gemini-2.5-pro`) when `GEMINI_API_KEY` is configured (or entered in Settings), with a built-in persona-aware heuristic fallback engine so the platform always runs reliably out of the box.

## Run Locally

**Prerequisites:** Node.js 20+

1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional: Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` and `JWT_SECRET`.
3. Run the development server (Express API + Vite HMR):
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000`.

## Build, Test & Production Run

```bash
npm run lint     # JavaScript syntax check
npm test         # Automated API & streaming integration tests
npm run build    # Build production frontend to dist/
npm start        # Run production Express server + built frontend
```

## Deploy to Vercel

1. Push this repository to GitHub.
2. In Vercel, create a new project and import the GitHub repo.
3. Set environment variables in Vercel:
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (optional, defaults to `gemini-2.5-flash`)
   - `JWT_SECRET`
   - `SUPABASE_URL` (or `NEXT_PUBLIC_SUPABASE_URL`)
   - `SUPABASE_SERVICE_ROLE_KEY` (server-side only, never expose to frontend)
   - `NODE_ENV=production`
4. In Supabase SQL Editor, run `supabase-schema.sql` from this repository to create the required tables.
5. Build Command: `npm run build` | Output Directory: `dist`.
6. Deploy.
