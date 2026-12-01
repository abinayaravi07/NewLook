import fs from "fs";
import os from "os";
import path from "path";
import { kv } from "@vercel/kv";
const localDataDir = process.env.NEWLOOK_DATA_DIR || path.join(os.homedir(), ".newlook-data");
const usersPath = path.join(localDataDir, "users.json");
const simulationsPath = path.join(localDataDir, "simulations.json");
const personasPath = path.join(localDataDir, "personas.json");
const memoryPath = path.join(localDataDir, "memory.json");
function ensureLocalDir() {
  if (!fs.existsSync(localDataDir)) {
    fs.mkdirSync(localDataDir, { recursive: true });
  }
}
function isKvEnabled() {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}
function readJsonFile(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}
function writeJsonFile(filePath, value) {
  ensureLocalDir();
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(value, null, 2), "utf-8");
  fs.renameSync(tmpPath, filePath);
}
async function loadUsers() {
  if (isKvEnabled()) {
    return await kv.get("newlook:users") || [];
  }
  return readJsonFile(usersPath, []);
}
async function saveUsers(users) {
  if (isKvEnabled()) {
    await kv.set("newlook:users", users);
    return;
  }
  writeJsonFile(usersPath, users);
}
async function loadUserSimulations(userId) {
  if (isKvEnabled()) {
    const perUser = await kv.get(`newlook:simulations:${userId}`);
    if (Array.isArray(perUser)) return perUser;
    const legacy = await kv.get("newlook:simulations");
    return Array.isArray(legacy?.[userId]) ? legacy[userId] : [];
  }
  const store = readJsonFile(simulationsPath, {});
  return Array.isArray(store[userId]) ? store[userId] : [];
}
async function saveUserSimulations(userId, simulations) {
  if (isKvEnabled()) {
    await kv.set(`newlook:simulations:${userId}`, simulations);
    return;
  }
  const store = readJsonFile(simulationsPath, {});
  store[userId] = simulations;
  writeJsonFile(simulationsPath, store);
}
async function upsertUserSimulation(userId, simulation) {
  const existing = await loadUserSimulations(userId);
  const filtered = existing.filter((s) => s?.id !== simulation?.id);
  const next = [simulation, ...filtered];
  await saveUserSimulations(userId, next);
  return next;
}
async function deleteUserSimulation(userId, simulationId) {
  const existing = await loadUserSimulations(userId);
  const next = existing.filter((s) => s?.id !== simulationId);
  await saveUserSimulations(userId, next);
  return next;
}
async function loadUserPersonas(userId) {
  if (isKvEnabled()) {
    return await kv.get(`newlook:personas:${userId}`) || [];
  }
  const store = readJsonFile(personasPath, {});
  return Array.isArray(store[userId]) ? store[userId] : [];
}
async function saveUserPersonas(userId, personas) {
  if (isKvEnabled()) {
    await kv.set(`newlook:personas:${userId}`, personas);
    return;
  }
  const store = readJsonFile(personasPath, {});
  store[userId] = personas;
  writeJsonFile(personasPath, store);
}
async function loadUserMemories(userId) {
  if (isKvEnabled()) {
    return await kv.get(`newlook:memory:${userId}`) || [];
  }
  const store = readJsonFile(memoryPath, {});
  return Array.isArray(store[userId]) ? store[userId] : [];
}
async function saveUserMemories(userId, memories) {
  if (isKvEnabled()) {
    await kv.set(`newlook:memory:${userId}`, memories);
    return;
  }
  const store = readJsonFile(memoryPath, {});
  store[userId] = memories;
  writeJsonFile(memoryPath, store);
}
export {
  deleteUserSimulation,
  isKvEnabled,
  loadUserMemories,
  loadUserPersonas,
  loadUserSimulations,
  loadUsers,
  saveUserMemories,
  saveUserPersonas,
  saveUserSimulations,
  saveUsers,
  upsertUserSimulation
};
