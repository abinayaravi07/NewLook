import fs from 'fs';
import os from 'os';
import path from 'path';
import { kv } from '@vercel/kv';
import type {
  AuthUser,
  MemoryRecord,
  MemoryStore,
  PersonaRecord,
  PersonaStore,
  SimulationStore,
} from './types';

const localDataDir = process.env.NEWLOOK_DATA_DIR || path.join(os.homedir(), '.newlook-data');
const usersPath = path.join(localDataDir, 'users.json');
const simulationsPath = path.join(localDataDir, 'simulations.json');
const personasPath = path.join(localDataDir, 'personas.json');
const memoryPath = path.join(localDataDir, 'memory.json');

function ensureLocalDir() {
  if (!fs.existsSync(localDataDir)) {
    fs.mkdirSync(localDataDir, { recursive: true });
  }
}

export function isKvEnabled(): boolean {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath: string, value: unknown) {
  ensureLocalDir();
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(value, null, 2), 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

export async function loadUsers(): Promise<AuthUser[]> {
  if (isKvEnabled()) {
    return (await kv.get<AuthUser[]>('newlook:users')) || [];
  }
  return readJsonFile<AuthUser[]>(usersPath, []);
}

export async function saveUsers(users: AuthUser[]) {
  if (isKvEnabled()) {
    await kv.set('newlook:users', users);
    return;
  }
  writeJsonFile(usersPath, users);
}

export async function loadUserSimulations(userId: string): Promise<any[]> {
  if (isKvEnabled()) {
    const perUser = await kv.get<any[]>(`newlook:simulations:${userId}`);
    if (Array.isArray(perUser)) return perUser;
    // Migrate legacy shared KV key if present
    const legacy = await kv.get<SimulationStore>('newlook:simulations');
    return Array.isArray(legacy?.[userId]) ? legacy[userId] : [];
  }
  const store = readJsonFile<SimulationStore>(simulationsPath, {});
  return Array.isArray(store[userId]) ? store[userId] : [];
}

export async function saveUserSimulations(userId: string, simulations: any[]) {
  if (isKvEnabled()) {
    await kv.set(`newlook:simulations:${userId}`, simulations);
    return;
  }
  const store = readJsonFile<SimulationStore>(simulationsPath, {});
  store[userId] = simulations;
  writeJsonFile(simulationsPath, store);
}

export async function upsertUserSimulation(userId: string, simulation: any): Promise<any[]> {
  const existing = await loadUserSimulations(userId);
  const filtered = existing.filter((s) => s?.id !== simulation?.id);
  const next = [simulation, ...filtered];
  await saveUserSimulations(userId, next);
  return next;
}

export async function deleteUserSimulation(userId: string, simulationId: string): Promise<any[]> {
  const existing = await loadUserSimulations(userId);
  const next = existing.filter((s) => s?.id !== simulationId);
  await saveUserSimulations(userId, next);
  return next;
}

export async function loadUserPersonas(userId: string): Promise<PersonaRecord[]> {
  if (isKvEnabled()) {
    return (await kv.get<PersonaRecord[]>(`newlook:personas:${userId}`)) || [];
  }
  const store = readJsonFile<PersonaStore>(personasPath, {});
  return Array.isArray(store[userId]) ? store[userId] : [];
}

export async function saveUserPersonas(userId: string, personas: PersonaRecord[]) {
  if (isKvEnabled()) {
    await kv.set(`newlook:personas:${userId}`, personas);
    return;
  }
  const store = readJsonFile<PersonaStore>(personasPath, {});
  store[userId] = personas;
  writeJsonFile(personasPath, store);
}

export async function loadUserMemories(userId: string): Promise<MemoryRecord[]> {
  if (isKvEnabled()) {
    return (await kv.get<MemoryRecord[]>(`newlook:memory:${userId}`)) || [];
  }
  const store = readJsonFile<MemoryStore>(memoryPath, {});
  return Array.isArray(store[userId]) ? store[userId] : [];
}

export async function saveUserMemories(userId: string, memories: MemoryRecord[]) {
  if (isKvEnabled()) {
    await kv.set(`newlook:memory:${userId}`, memories);
    return;
  }
  const store = readJsonFile<MemoryStore>(memoryPath, {});
  store[userId] = memories;
  writeJsonFile(memoryPath, store);
}
