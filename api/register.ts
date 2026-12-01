import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createUser, findUserByEmail, generateToken, sanitizeUser, validateEmail } from './_lib/auth';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { email, password, name } = req.body || {};
    const emailStr = String(email || '').trim();
    const passwordStr = String(password || '');

    if (!emailStr || !passwordStr) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    if (!validateEmail(emailStr)) {
      return res.status(400).json({ error: 'Please enter a valid email address' });
    }
    if (passwordStr.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const existing = await findUserByEmail(emailStr);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const user = await createUser(emailStr, passwordStr, name ? String(name) : undefined);
    const token = generateToken({ id: user.id, email: user.email });

    return res.json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || 'Failed to register' });
  }
}
