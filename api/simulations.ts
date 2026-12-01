import type { VercelRequest, VercelResponse } from '@vercel/node';
import { authenticateHeader } from './_lib/auth';
import {
  deleteUserSimulation,
  loadUserSimulations,
  saveUserSimulations,
  upsertUserSimulation,
} from './_lib/storage';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const payload = authenticateHeader(req.headers.authorization);
  if (!payload) return res.status(401).json({ error: 'Unauthorized' });
  const userId = String(payload.id);

  if (req.method === 'GET') {
    const simulations = await loadUserSimulations(userId);
    return res.json({ success: true, simulations });
  }

  if (req.method === 'POST') {
    const { simulation, simulations } = req.body || {};
    if (simulation && typeof simulation === 'object') {
      const next = await upsertUserSimulation(userId, simulation);
      return res.json({ success: true, simulations: next });
    }
    const nextList = Array.isArray(simulations) ? simulations : [];
    await saveUserSimulations(userId, nextList);
    return res.json({ success: true, simulations: nextList });
  }

  if (req.method === 'DELETE') {
    const id = typeof req.query?.id === 'string' ? req.query.id : req.body?.id;
    if (!id) return res.status(400).json({ error: 'Simulation id is required' });
    const next = await deleteUserSimulation(userId, String(id));
    return res.json({ success: true, simulations: next });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
