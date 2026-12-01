import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { AuthUser, JwtUser, PublicUser } from './types';
import { loadUsers, saveUsers } from './storage';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export function generateToken(user: JwtUser) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string) {
  return jwt.verify(token, JWT_SECRET) as JwtUser;
}

export function extractBearerToken(authHeader?: string | string[]): string | null {
  const raw = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (!raw || !raw.startsWith('Bearer ')) return null;
  return raw.slice(7).trim() || null;
}

export function authenticateHeader(authHeader?: string | string[]): JwtUser | null {
  const token = extractBearerToken(authHeader);
  if (!token) return null;
  try {
    return verifyToken(token);
  } catch {
    return null;
  }
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function sanitizeUser(user: AuthUser): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name || user.email.split('@')[0],
    preferredModel: user.preferredModel,
  };
}

export async function createUser(email: string, password: string, name?: string): Promise<AuthUser> {
  const users = await loadUsers();
  const normalizedEmail = email.trim().toLowerCase();
  const safeName = (name || normalizedEmail.split('@')[0]).trim() || normalizedEmail.split('@')[0];
  const nextId = users.length ? Math.max(...users.map((user) => user.id)) + 1 : 1;
  const record: AuthUser = {
    id: nextId,
    email: normalizedEmail,
    name: safeName,
    passwordHash: bcrypt.hashSync(password, 10),
    createdAt: Date.now(),
  };
  users.push(record);
  await saveUsers(users);
  return record;
}

export async function findUserByEmail(email: string) {
  const users = await loadUsers();
  return users.find((user) => user.email === email.trim().toLowerCase()) || null;
}

export async function findUserById(id: number) {
  const users = await loadUsers();
  return users.find((user) => user.id === id) || null;
}

export async function updateUserPreferences(id: number, patch: { name?: string; preferredModel?: string }) {
  const users = await loadUsers();
  const idx = users.findIndex((user) => user.id === id);
  if (idx === -1) return null;
  if (typeof patch.name === 'string' && patch.name.trim()) {
    users[idx].name = patch.name.trim();
  }
  if (typeof patch.preferredModel === 'string' && patch.preferredModel.trim()) {
    users[idx].preferredModel = patch.preferredModel.trim();
  }
  await saveUsers(users);
  return users[idx];
}
