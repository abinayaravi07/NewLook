import type { VercelRequest, VercelResponse } from '@vercel/node';
import { authenticateHeader } from './_lib/auth';
import { loadUserMemories, saveUserMemories } from './_lib/storage';
import type { MemoryRecord } from './_lib/types';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const payload = authenticateHeader(req.headers.authorization);
  if (!payload) return res.status(401).json({ error: 'Unauthorized' });
  const userId = String(payload.id);

  if (req.method === 'GET') {
    const memories = await loadUserMemories(userId);
    return res.json({ success: true, memories });
  }

  if (req.method === 'POST') {
    const { memory } = req.body || {};
    if (!memory || !memory.topic || !memory.summary) {
      return res.status(400).json({ error: 'Memory topic and summary are required' });
    }
    const existing = await loadUserMemories(userId);
    const record: MemoryRecord = {
      id: memory.id || `mem-${Date.now()}`,
      topic: String(memory.topic).trim(),
      date: memory.date || new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      summary: String(memory.summary).trim(),
      relevance: memory.relevance || 'High',
      industry: memory.industry,
      simulationId: memory.simulationId,
      createdAt: memory.createdAt || Date.now(),
    };
    const next = [record, ...existing.filter((m) => m.id !== record.id)];
    await saveUserMemories(userId, next);
    return res.json({ success: true, memories: next });
  }

  if (req.method === 'DELETE') {
    const id = typeof req.query?.id === 'string' ? req.query.id : req.body?.id;
    if (!id) return res.status(400).json({ error: 'Memory id is required' });
    const existing = await loadUserMemories(userId);
    const next = existing.filter((m) => m.id !== String(id));
    await saveUserMemories(userId, next);
    return res.json({ success: true, memories: next });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
