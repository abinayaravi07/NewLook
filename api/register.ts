import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createUser, generateToken, findUserByEmail } from './_lib/auth';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { email, password, name } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const existing = await findUserByEmail(String(email));
    if (existing) return res.status(409).json({ error: 'User already exists' });

    const user = await createUser(String(email), String(password), name ? String(name) : undefined);
    const token = generateToken({ id: user.id, email: user.email });

    return res.json({
      success: true,
      token,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || 'Failed to register' });
  }
}
