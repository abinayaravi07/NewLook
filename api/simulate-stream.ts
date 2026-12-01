import type { VercelRequest, VercelResponse } from '@vercel/node';
import { authenticateHeader } from './_lib/auth';
import { streamSimulationEvents } from './_lib/simulate';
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

  if (!idea || !String(idea).trim()) {
    return res.status(400).json({ error: 'Idea description is required' });
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  try {
    const memoryContext = payload ? await loadUserMemories(String(payload.id)) : [];
    const generator = streamSimulationEvents({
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

    for await (const event of generator) {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    }
    res.end();
  } catch (error: any) {
    res.write(`data: ${JSON.stringify({ type: 'error', error: error?.message || 'Simulation stream failed' })}\n\n`);
    res.end();
  }
}
