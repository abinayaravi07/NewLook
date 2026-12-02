import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  createUserRecord,
  findUserByEmailRecord,
  findUserByIdRecord,
  updateUserPreferencesRecord
} from "./storage.js";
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
  const normalizedEmail = email.trim().toLowerCase();
  const safeName = (name || normalizedEmail.split("@")[0]).trim() || normalizedEmail.split("@")[0];
  return createUserRecord({
    email: normalizedEmail,
    name: safeName,
    passwordHash: bcrypt.hashSync(password, 10),
    createdAt: Date.now()
  });
}
async function findUserByEmail(email) {
  return findUserByEmailRecord(email);
}
async function findUserById(id) {
  return findUserByIdRecord(id);
}
async function updateUserPreferences(id, patch) {
  return updateUserPreferencesRecord(id, patch);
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
