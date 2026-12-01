import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { loadUsers, saveUsers } from "./storage.js";
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";
function generateToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
}
function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}
function extractBearerToken(authHeader) {
  const raw = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (!raw || !raw.startsWith("Bearer ")) return null;
  return raw.slice(7).trim() || null;
}
function authenticateHeader(authHeader) {
  const token = extractBearerToken(authHeader);
  if (!token) return null;
  try {
    return verifyToken(token);
  } catch {
    return null;
  }
}
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
function sanitizeUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name || user.email.split("@")[0],
    preferredModel: user.preferredModel
  };
}
async function createUser(email, password, name) {
  const users = await loadUsers();
  const normalizedEmail = email.trim().toLowerCase();
  const safeName = (name || normalizedEmail.split("@")[0]).trim() || normalizedEmail.split("@")[0];
  const nextId = users.length ? Math.max(...users.map((user) => user.id)) + 1 : 1;
  const record = {
    id: nextId,
    email: normalizedEmail,
    name: safeName,
    passwordHash: bcrypt.hashSync(password, 10),
    createdAt: Date.now()
  };
  users.push(record);
  await saveUsers(users);
  return record;
}
async function findUserByEmail(email) {
  const users = await loadUsers();
  return users.find((user) => user.email === email.trim().toLowerCase()) || null;
}
async function findUserById(id) {
  const users = await loadUsers();
  return users.find((user) => user.id === id) || null;
}
async function updateUserPreferences(id, patch) {
  const users = await loadUsers();
  const idx = users.findIndex((user) => user.id === id);
  if (idx === -1) return null;
  if (typeof patch.name === "string" && patch.name.trim()) {
    users[idx].name = patch.name.trim();
  }
  if (typeof patch.preferredModel === "string" && patch.preferredModel.trim()) {
    users[idx].preferredModel = patch.preferredModel.trim();
  }
  await saveUsers(users);
  return users[idx];
}
export {
  authenticateHeader,
  createUser,
  extractBearerToken,
  findUserByEmail,
  findUserById,
  generateToken,
  sanitizeUser,
  updateUserPreferences,
  validateEmail,
  verifyToken
};
