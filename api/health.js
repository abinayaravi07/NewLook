import { DEFAULT_GEMINI_MODEL, hasConfiguredGeminiKey } from "./_lib/simulate.js";
import { isKvEnabled } from "./_lib/storage.js";
function handler(_req, res) {
  return res.json({
    status: "ok",
    service: "NewLook AI Strategy Platform",
    aiEngine: hasConfiguredGeminiKey() ? "gemini" : "heuristic",
    model: DEFAULT_GEMINI_MODEL,
    storage: isKvEnabled() ? "vercel-kv" : "local-json",
    timestamp: Date.now()
  });
}
export {
  handler as default
};
