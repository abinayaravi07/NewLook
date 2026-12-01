import { authenticateHeader } from "./_lib/auth.js";
import { streamSimulationEvents } from "./_lib/simulate.js";
import { loadUserMemories } from "./_lib/storage.js";
async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const payload = authenticateHeader(req.headers.authorization);
  const { idea, audience, industry, goal, selectedPersonas, personaDetails, apiKeyOverride, model, demo } = req.body || {};
  if (!payload && !demo) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  if (!idea || !String(idea).trim()) {
    return res.status(400).json({ error: "Idea description is required" });
  }
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  try {
    const memoryContext = payload ? await loadUserMemories(String(payload.id)) : [];
    const generator = streamSimulationEvents({
      idea: String(idea),
      audience: audience ? String(audience) : void 0,
      industry: industry ? String(industry) : void 0,
      goal: goal ? String(goal) : void 0,
      selectedPersonas: Array.isArray(selectedPersonas) ? selectedPersonas.map(String) : void 0,
      personaDetails: Array.isArray(personaDetails) ? personaDetails : void 0,
      memoryContext,
      apiKeyOverride: payload && apiKeyOverride ? String(apiKeyOverride) : void 0,
      model: model ? String(model) : void 0
    });
    for await (const event of generator) {
      res.write(`data: ${JSON.stringify(event)}

`);
    }
    res.end();
  } catch (error) {
    res.write(`data: ${JSON.stringify({ type: "error", error: error?.message || "Simulation stream failed" })}

`);
    res.end();
  }
}
export {
  handler as default
};
