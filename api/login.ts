import bcrypt from 'bcryptjs';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { findUserByEmail, generateToken, sanitizeUser } from './_lib/auth';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { email, password } = req.body || {};
    const emailStr = String(email || '').trim();
    const passwordStr = String(password || '');

    if (!emailStr || !passwordStr) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await findUserByEmail(emailStr);
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    const matches = bcrypt.compareSync(passwordStr, user.passwordHash);
    if (!matches) return res.status(401).json({ error: 'Invalid email or password' });

    const token = generateToken({ id: user.id, email: user.email });
    return res.json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || 'Failed to login' });
  }
}
