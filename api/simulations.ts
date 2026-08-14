import type { VercelRequest, VercelResponse } from '@vercel/node';
import { loadSimulationsStore, saveSimulationsStore } from './_lib/storage';
import { verifyToken } from './_lib/auth';

function getUserId(req: VercelRequest) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  try {
    return String(verifyToken(auth.slice(7)).id);
  } catch {
    return null;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  if (req.method === 'GET') {
    const store = await loadSimulationsStore();
    return res.json({ success: true, simulations: store[userId] || [] });
  }

  if (req.method === 'POST') {
    const { simulations } = req.body || {};
    const store = await loadSimulationsStore();
    store[userId] = Array.isArray(simulations) ? simulations : [];
    await saveSimulationsStore(store);
    return res.json({ success: true, simulations: store[userId] });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
