import type { VercelRequest, VercelResponse } from '@vercel/node';
import { findUserById, verifyToken } from './_lib/auth';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const payload = verifyToken(auth.slice(7));
    const user = await findUserById(payload.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    return res.json({
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}
