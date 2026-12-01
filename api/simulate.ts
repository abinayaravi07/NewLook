import type { VercelRequest, VercelResponse } from '@vercel/node';
import { authenticateHeader } from './_lib/auth';
import { runSimulation } from './_lib/simulate';
import { loadUserMemories } from './_lib/storage';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const payload = authenticateHeader(req.headers.authorization);
  const { idea, audience, industry, goal, selectedPersonas, personaDetails, apiKeyOverride, model, demo } = req.body || {};

  if (!payload && !demo) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    if (!idea || !String(idea).trim()) {
      return res.status(400).json({ error: 'Idea description is required' });
    }

    const memoryContext = payload ? await loadUserMemories(String(payload.id)) : [];

    const simulationData = await runSimulation({
      idea: String(idea),
      audience: audience ? String(audience) : undefined,
      industry: industry ? String(industry) : undefined,
      goal: goal ? String(goal) : undefined,
      selectedPersonas: Array.isArray(selectedPersonas) ? selectedPersonas.map(String) : undefined,
      personaDetails: Array.isArray(personaDetails) ? personaDetails : undefined,
      memoryContext,
      apiKeyOverride: payload && apiKeyOverride ? String(apiKeyOverride) : undefined,
      model: model ? String(model) : undefined,
    });

    return res.json({ success: true, simulationData });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || 'Failed to process simulation' });
  }
}
