import type { VercelRequest, VercelResponse } from '@vercel/node';
import { authenticateHeader } from './_lib/auth';
import { answerFollowUp } from './_lib/simulate';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const payload = authenticateHeader(req.headers.authorization);
  const { simulation, question, targetAgentName, apiKeyOverride, model, demo } = req.body || {};

  if (!payload && !demo) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!simulation || !simulation.idea || !question || !String(question).trim()) {
    return res.status(400).json({ error: 'Simulation context and question are required' });
  }

  try {
    const message = await answerFollowUp({
      simulation,
      question: String(question).trim(),
      targetAgentName: targetAgentName ? String(targetAgentName) : undefined,
      apiKeyOverride: payload && apiKeyOverride ? String(apiKeyOverride) : undefined,
      model: model ? String(model) : undefined,
    });
    return res.json({ success: true, message });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || 'Failed to answer follow-up' });
  }
}
