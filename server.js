import express from "express";
import path from "path";
import { pathToFileURL } from "url";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import healthHandler from "./api/health.js";
import registerHandler from "./api/register.js";
import loginHandler from "./api/login.js";
import logoutHandler from "./api/logout.js";
import meHandler from "./api/me.js";
import simulationsHandler from "./api/simulations.js";
import simulateHandler from "./api/simulate.js";
import simulateStreamHandler from "./api/simulate-stream.js";
import followupHandler from "./api/followup.js";
import personasHandler from "./api/personas.js";
import memoryHandler from "./api/memory.js";
dotenv.config();
function adaptHandler(handler) {
  return async (req, res, next) => {
    try {
      await handler(req, res);
    } catch (err) {
      next(err);
    }
  };
}
async function createApp(options) {
  const app = express();
  app.use(express.json({ limit: "10mb" }));
  app.all("/api/health", adaptHandler(healthHandler));
  app.all("/api/register", adaptHandler(registerHandler));
  app.all("/api/login", adaptHandler(loginHandler));
  app.all("/api/logout", adaptHandler(logoutHandler));
  app.all("/api/me", adaptHandler(meHandler));
  app.all("/api/simulations", adaptHandler(simulationsHandler));
  app.all("/api/simulate", adaptHandler(simulateHandler));
  app.all("/api/simulate-stream", adaptHandler(simulateStreamHandler));
  app.all("/api/followup", adaptHandler(followupHandler));
  app.all("/api/personas", adaptHandler(personasHandler));
  app.all("/api/memory", adaptHandler(memoryHandler));
  const isProd = process.env.NODE_ENV === "production" || process.argv.includes("--prod");
  const shouldUseVite = options?.withVite ?? !isProd;
  if (shouldUseVite) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
  return app;
}
const isEntrypoint = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isEntrypoint) {
  const PORT = Number(process.env.PORT || 3e3);
  createApp().then((app) => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`NewLook server listening on http://localhost:${PORT}`);
    });
  });
}
export {
  createApp
};
