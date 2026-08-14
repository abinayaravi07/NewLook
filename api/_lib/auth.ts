import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { AuthUser, JwtUser } from './types';
import { loadUsers, saveUsers } from './storage';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export function generateToken(user: JwtUser) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string) {
  return jwt.verify(token, JWT_SECRET) as JwtUser;
}

export async function createUser(email: string, password: string, name?: string) {
  const users = await loadUsers();
  const normalizedEmail = email.toLowerCase();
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
  return users.find((user) => user.email === email.toLowerCase()) || null;
}

export async function findUserById(id: number) {
  const users = await loadUsers();
  return users.find((user) => user.id === id) || null;
}
