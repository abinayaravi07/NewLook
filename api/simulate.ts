import type { VercelRequest, VercelResponse } from '@vercel/node';
import { verifyToken } from './_lib/auth';
import { runSimulation } from './_lib/simulate';

function isAuthorized(req: VercelRequest) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return false;
  try {
    verifyToken(auth.slice(7));
    return true;
  } catch {
    return false;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!isAuthorized(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { idea, audience, industry, goal, selectedPersonas } = req.body || {};
    if (!idea) return res.status(400).json({ error: 'Idea description is required' });

    const simulationData = await runSimulation({
      idea: String(idea),
      audience: audience ? String(audience) : undefined,
      industry: industry ? String(industry) : undefined,
      goal: goal ? String(goal) : undefined,
      selectedPersonas: Array.isArray(selectedPersonas) ? selectedPersonas.map(String) : undefined,
    });

    return res.json({ success: true, simulationData });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || 'Failed to process simulation' });
  }
}
