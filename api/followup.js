import { authenticateHeader } from "./_lib/auth.js";
import { answerFollowUp } from "./_lib/simulate.js";
async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const payload = authenticateHeader(req.headers.authorization);
  const { simulation, question, targetAgentName, apiKeyOverride, model, demo } = req.body || {};
  if (!payload && !demo) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  if (!simulation || !simulation.idea || !question || !String(question).trim()) {
    return res.status(400).json({ error: "Simulation context and question are required" });
  }
  try {
    const message = await answerFollowUp({
      simulation,
      question: String(question).trim(),
      targetAgentName: targetAgentName ? String(targetAgentName) : void 0,
      apiKeyOverride: payload && apiKeyOverride ? String(apiKeyOverride) : void 0,
      model: model ? String(model) : void 0
    });
    return res.json({ success: true, message });
  } catch (error) {
    return res.status(500).json({ error: error?.message || "Failed to answer follow-up" });
  }
}
export {
  handler as default
};
