import type { VercelRequest, VercelResponse } from '@vercel/node';
import { authenticateHeader } from './_lib/auth';
import { loadUserPersonas, saveUserPersonas } from './_lib/storage';
import type { PersonaRecord } from './_lib/types';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const payload = authenticateHeader(req.headers.authorization);
  if (!payload) return res.status(401).json({ error: 'Unauthorized' });
  const userId = String(payload.id);

  if (req.method === 'GET') {
    const personas = await loadUserPersonas(userId);
    return res.json({ success: true, personas });
  }

  if (req.method === 'POST') {
    const { persona, personas } = req.body || {};
    if (persona && typeof persona === 'object') {
      const existing = await loadUserPersonas(userId);
      const record: PersonaRecord = {
        ...persona,
        id: persona.id || `custom-${Date.now()}`,
        isCustom: true,
      };
      const next = [...existing.filter((p) => p.id !== record.id), record];
      await saveUserPersonas(userId, next);
      return res.json({ success: true, personas: next });
    }
    if (Array.isArray(personas)) {
      await saveUserPersonas(userId, personas);
      return res.json({ success: true, personas });
    }
    return res.status(400).json({ error: 'Persona payload is required' });
  }

  if (req.method === 'DELETE') {
    const id = typeof req.query?.id === 'string' ? req.query.id : req.body?.id;
    if (!id) return res.status(400).json({ error: 'Persona id is required' });
    const existing = await loadUserPersonas(userId);
    const next = existing.filter((p) => p.id !== String(id));
    await saveUserPersonas(userId, next);
    return res.json({ success: true, personas: next });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
