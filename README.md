# NewLook

## AI Strategy Simulation Platform

NewLook is a full-stack AI strategy simulation platform with login, per-user simulations, and executive board analysis.

## Run Locally

**Prerequisites:** Node.js

1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Deploy to Vercel

1. Push this repository to GitHub.
2. In Vercel, create a new project and import the GitHub repo.
3. Set the environment variables in Vercel:
   - `GEMINI_API_KEY`
   - `JWT_SECRET`
   - `NODE_ENV=production`
4. Add a Redis storage integration in Vercel for persistent users and simulations.
5. Set the build command to `npm run build`.
6. Set the output directory to `dist`.
7. Deploy.

## One-Link Deployment

After deployment, Vercel gives you one public URL. That is the link you can open from any device to use NewLook.

## Notes

- The demo experience is only available from the explicit Explore Demo button in the app.
