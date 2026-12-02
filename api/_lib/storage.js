import fs from "fs";
import os from "os";
import path from "path";
import { createClient } from "@supabase/supabase-js";
import { kv } from "@vercel/kv";

const localDataDir = process.env.NEWLOOK_DATA_DIR || path.join(os.homedir(), ".newlook-data");
const usersPath = path.join(localDataDir, "users.json");
const simulationsPath = path.join(localDataDir, "simulations.json");
const personasPath = path.join(localDataDir, "personas.json");
const memoryPath = path.join(localDataDir, "memory.json");

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;
const supabase = supabaseUrl && supabaseServiceRoleKey ? createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { persistSession: false }
}) : null;

function isProductionRuntime() {
  return process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
}

function ensureLocalDir() {
  if (!fs.existsSync(localDataDir)) {
    fs.mkdirSync(localDataDir, { recursive: true });
  }
}

function isSupabaseEnabled() {
  return Boolean(supabase);
}

function isKvEnabled() {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

function getStorageBackend() {
  if (isSupabaseEnabled()) return "supabase-postgres";
  if (isProductionRuntime()) return "misconfigured";
  if (isKvEnabled()) return "vercel-kv";
  return "local-json";
}

function assertStorageConfigured() {
  if (getStorageBackend() === "misconfigured") {
    throw new Error("Storage is not configured for production. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel.");
  }
}

function normalizeUserId(userId) {
  const parsed = Number(userId);
  return Number.isFinite(parsed) ? parsed : userId;
}

function normalizeEntityId(prefix, id, idx) {
  if (typeof id === "string" && id.trim()) return id.trim();
  return `${prefix}-${Date.now()}-${idx + 1}`;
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
  assertStorageConfigured();
  ensureLocalDir();
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(value, null, 2), "utf-8");
  fs.renameSync(tmpPath, filePath);
}

function toUserRecord(row) {
  return {
    id: row.id,
    email: row.email,
    name: row.name || row.email.split("@")[0],
    passwordHash: row.password_hash,
    preferredModel: row.preferred_model || void 0,
    createdAt: row.created_at
  };
}

async function loadUsersFromSupabase() {
  const { data, error } = await supabase.from("nl_users").select("id,email,name,password_hash,preferred_model,created_at").order("id", { ascending: true });
  if (error) throw new Error(`Failed to load users from Supabase: ${error.message}`);
  return (data || []).map(toUserRecord);
}

async function findUserByEmailRecord(email) {
  if (isSupabaseEnabled()) {
    const { data, error } = await supabase.from("nl_users").select("id,email,name,password_hash,preferred_model,created_at").eq("email", email.trim().toLowerCase()).maybeSingle();
    if (error) throw new Error(`Failed to find user by email: ${error.message}`);
    return data ? toUserRecord(data) : null;
  }
  const users = await loadUsers();
  return users.find((user) => user.email === email.trim().toLowerCase()) || null;
}

async function findUserByIdRecord(id) {
  if (isSupabaseEnabled()) {
    const { data, error } = await supabase.from("nl_users").select("id,email,name,password_hash,preferred_model,created_at").eq("id", normalizeUserId(id)).maybeSingle();
    if (error) throw new Error(`Failed to find user by id: ${error.message}`);
    return data ? toUserRecord(data) : null;
  }
  const users = await loadUsers();
  return users.find((user) => user.id === id) || null;
}

async function createUserRecord(record) {
  if (isSupabaseEnabled()) {
    const payload = {
      email: record.email,
      name: record.name,
      password_hash: record.passwordHash,
      preferred_model: record.preferredModel || null,
      created_at: record.createdAt
    };
    const { data, error } = await supabase.from("nl_users").insert(payload).select("id,email,name,password_hash,preferred_model,created_at").single();
    if (error) throw new Error(`Failed to create user: ${error.message}`);
    return toUserRecord(data);
  }
  const users = await loadUsers();
  const nextId = users.length ? Math.max(...users.map((user) => Number(user.id) || 0)) + 1 : 1;
  const nextRecord = { ...record, id: nextId };
  users.push(nextRecord);
  await saveUsers(users);
  return nextRecord;
}

async function updateUserPreferencesRecord(id, patch) {
  if (isSupabaseEnabled()) {
    const updatePayload = {};
    if (typeof patch.name === "string" && patch.name.trim()) {
      updatePayload.name = patch.name.trim();
    }
    if (typeof patch.preferredModel === "string" && patch.preferredModel.trim()) {
      updatePayload.preferred_model = patch.preferredModel.trim();
    }
    if (!Object.keys(updatePayload).length) {
      return findUserByIdRecord(id);
    }
    const { data, error } = await supabase.from("nl_users").update(updatePayload).eq("id", normalizeUserId(id)).select("id,email,name,password_hash,preferred_model,created_at").maybeSingle();
    if (error) throw new Error(`Failed to update user preferences: ${error.message}`);
    return data ? toUserRecord(data) : null;
  }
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

async function loadUsers() {
  if (isSupabaseEnabled()) {
    return loadUsersFromSupabase();
  }
  assertStorageConfigured();
  if (isKvEnabled()) {
    return await kv.get("newlook:users") || [];
  }
  return readJsonFile(usersPath, []);
}

async function saveUsers(users) {
  if (isSupabaseEnabled()) {
    const rows = users.map((user) => ({
      id: user.id,
      email: user.email,
      name: user.name || user.email.split("@")[0],
      password_hash: user.passwordHash,
      preferred_model: user.preferredModel || null,
      created_at: user.createdAt || Date.now()
    }));
    if (rows.length) {
      const { error: upsertError } = await supabase.from("nl_users").upsert(rows, { onConflict: "id" });
      if (upsertError) throw new Error(`Failed to save users to Supabase: ${upsertError.message}`);
    }
    const { data: existingRows, error: existingError } = await supabase.from("nl_users").select("id");
    if (existingError) throw new Error(`Failed to query existing users: ${existingError.message}`);
    const keepIds = new Set(rows.map((row) => row.id));
    const removeIds = (existingRows || []).map((row) => row.id).filter((id) => !keepIds.has(id));
    if (removeIds.length) {
      const { error: deleteError } = await supabase.from("nl_users").delete().in("id", removeIds);
      if (deleteError) throw new Error(`Failed to delete stale users: ${deleteError.message}`);
    }
    return;
  }
  assertStorageConfigured();
  if (isKvEnabled()) {
    await kv.set("newlook:users", users);
    return;
  }
  writeJsonFile(usersPath, users);
}

async function loadUserSimulations(userId) {
  if (isSupabaseEnabled()) {
    const storageUserId = normalizeUserId(userId);
    const { data, error } = await supabase.from("nl_simulations").select("payload").eq("user_id", storageUserId).order("updated_at", { ascending: false });
    if (error) throw new Error(`Failed to load simulations: ${error.message}`);
    return (data || []).map((row) => row.payload);
  }
  assertStorageConfigured();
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
  if (isSupabaseEnabled()) {
    const storageUserId = normalizeUserId(userId);
    const normalized = (Array.isArray(simulations) ? simulations : []).map((simulation, idx) => ({
      ...simulation,
      id: normalizeEntityId("sim", simulation?.id, idx)
    }));
    const { error: deleteError } = await supabase.from("nl_simulations").delete().eq("user_id", storageUserId);
    if (deleteError) throw new Error(`Failed to clear simulations: ${deleteError.message}`);
    if (normalized.length) {
      const rows = normalized.map((simulation) => ({
        user_id: storageUserId,
        id: simulation.id,
        payload: simulation
      }));
      const { error: insertError } = await supabase.from("nl_simulations").insert(rows);
      if (insertError) throw new Error(`Failed to save simulations: ${insertError.message}`);
    }
    return;
  }
  assertStorageConfigured();
  if (isKvEnabled()) {
    await kv.set(`newlook:simulations:${userId}`, simulations);
    return;
  }
  const store = readJsonFile(simulationsPath, {});
  store[userId] = simulations;
  writeJsonFile(simulationsPath, store);
}
async function upsertUserSimulation(userId, simulation) {
  if (isSupabaseEnabled()) {
    const storageUserId = normalizeUserId(userId);
    const record = {
      ...simulation,
      id: normalizeEntityId("sim", simulation?.id, 0)
    };
    const { error } = await supabase.from("nl_simulations").upsert({
      user_id: storageUserId,
      id: record.id,
      payload: record
    }, { onConflict: "user_id,id" });
    if (error) throw new Error(`Failed to upsert simulation: ${error.message}`);
    return loadUserSimulations(userId);
  }
  const existing = await loadUserSimulations(userId);
  const filtered = existing.filter((s) => s?.id !== simulation?.id);
  const next = [simulation, ...filtered];
  await saveUserSimulations(userId, next);
  return next;
}

async function deleteUserSimulation(userId, simulationId) {
  if (isSupabaseEnabled()) {
    const storageUserId = normalizeUserId(userId);
    const { error } = await supabase.from("nl_simulations").delete().eq("user_id", storageUserId).eq("id", simulationId);
    if (error) throw new Error(`Failed to delete simulation: ${error.message}`);
    return loadUserSimulations(userId);
  }
  const existing = await loadUserSimulations(userId);
  const next = existing.filter((s) => s?.id !== simulationId);
  await saveUserSimulations(userId, next);
  return next;
}

async function loadUserPersonas(userId) {
  if (isSupabaseEnabled()) {
    const storageUserId = normalizeUserId(userId);
    const { data, error } = await supabase.from("nl_personas").select("payload").eq("user_id", storageUserId).order("updated_at", { ascending: false });
    if (error) throw new Error(`Failed to load personas: ${error.message}`);
    return (data || []).map((row) => row.payload);
  }
  assertStorageConfigured();
  if (isKvEnabled()) {
    return await kv.get(`newlook:personas:${userId}`) || [];
  }
  const store = readJsonFile(personasPath, {});
  return Array.isArray(store[userId]) ? store[userId] : [];
}

async function saveUserPersonas(userId, personas) {
  if (isSupabaseEnabled()) {
    const storageUserId = normalizeUserId(userId);
    const normalized = (Array.isArray(personas) ? personas : []).map((persona, idx) => ({
      ...persona,
      id: normalizeEntityId("persona", persona?.id, idx)
    }));
    const { error: deleteError } = await supabase.from("nl_personas").delete().eq("user_id", storageUserId);
    if (deleteError) throw new Error(`Failed to clear personas: ${deleteError.message}`);
    if (normalized.length) {
      const rows = normalized.map((persona) => ({
        user_id: storageUserId,
        id: persona.id,
        payload: persona
      }));
      const { error: insertError } = await supabase.from("nl_personas").insert(rows);
      if (insertError) throw new Error(`Failed to save personas: ${insertError.message}`);
    }
    return;
  }
  assertStorageConfigured();
  if (isKvEnabled()) {
    await kv.set(`newlook:personas:${userId}`, personas);
    return;
  }
  const store = readJsonFile(personasPath, {});
  store[userId] = personas;
  writeJsonFile(personasPath, store);
}
async function loadUserMemories(userId) {
  if (isSupabaseEnabled()) {
    const storageUserId = normalizeUserId(userId);
    const { data, error } = await supabase.from("nl_memories").select("payload").eq("user_id", storageUserId).order("updated_at", { ascending: false });
    if (error) throw new Error(`Failed to load memories: ${error.message}`);
    return (data || []).map((row) => row.payload);
  }
  assertStorageConfigured();
  if (isKvEnabled()) {
    return await kv.get(`newlook:memory:${userId}`) || [];
  }
  const store = readJsonFile(memoryPath, {});
  return Array.isArray(store[userId]) ? store[userId] : [];
}

async function saveUserMemories(userId, memories) {
  if (isSupabaseEnabled()) {
    const storageUserId = normalizeUserId(userId);
    const normalized = (Array.isArray(memories) ? memories : []).map((memory, idx) => ({
      ...memory,
      id: normalizeEntityId("mem", memory?.id, idx)
    }));
    const { error: deleteError } = await supabase.from("nl_memories").delete().eq("user_id", storageUserId);
    if (deleteError) throw new Error(`Failed to clear memories: ${deleteError.message}`);
    if (normalized.length) {
      const rows = normalized.map((memory) => ({
        user_id: storageUserId,
        id: memory.id,
        payload: memory
      }));
      const { error: insertError } = await supabase.from("nl_memories").insert(rows);
      if (insertError) throw new Error(`Failed to save memories: ${insertError.message}`);
    }
    return;
  }
  assertStorageConfigured();
  if (isKvEnabled()) {
    await kv.set(`newlook:memory:${userId}`, memories);
    return;
  }
  const store = readJsonFile(memoryPath, {});
  store[userId] = memories;
  writeJsonFile(memoryPath, store);
}

export {
  createUserRecord,
  deleteUserSimulation,
  findUserByEmailRecord,
  findUserByIdRecord,
  getStorageBackend,
  isKvEnabled,
  isSupabaseEnabled,
  loadUserMemories,
  loadUserPersonas,
  loadUserSimulations,
  loadUsers,
  saveUserMemories,
  saveUserPersonas,
  saveUserSimulations,
  saveUsers,
  updateUserPreferencesRecord,
  upsertUserSimulation
};
