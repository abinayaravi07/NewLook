import { DEFAULT_GEMINI_MODEL, hasConfiguredGeminiKey } from "./_lib/simulate.js";
import { getStorageBackend } from "./_lib/storage.js";
function handler(_req, res) {
  return res.json({
    status: "ok",
    service: "NewLook AI Strategy Platform",
    aiEngine: hasConfiguredGeminiKey() ? "gemini" : "heuristic",
    model: DEFAULT_GEMINI_MODEL,
    storage: getStorageBackend(),
    timestamp: Date.now()
  });
}
export {
  handler as default
};
