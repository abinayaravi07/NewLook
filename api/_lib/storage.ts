import fs from 'fs';
import os from 'os';
import path from 'path';
import { kv } from '@vercel/kv';
import type { AuthUser, SimulationStore } from './types';

const localDataDir = path.join(os.homedir(), '.newlook-data');
const usersPath = path.join(localDataDir, 'users.json');
const simulationsPath = path.join(localDataDir, 'simulations.json');

function ensureLocalDir() {
  if (!fs.existsSync(localDataDir)) {
    fs.mkdirSync(localDataDir, { recursive: true });
  }
}

function useKv() {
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
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2), 'utf-8');
}

export async function loadUsers(): Promise<AuthUser[]> {
  if (useKv()) {
    return (await kv.get<AuthUser[]>('newlook:users')) || [];
  }
  return readJsonFile<AuthUser[]>(usersPath, []);
}

export async function saveUsers(users: AuthUser[]) {
  if (useKv()) {
    await kv.set('newlook:users', users);
    return;
  }
  writeJsonFile(usersPath, users);
}

export async function loadSimulationsStore(): Promise<SimulationStore> {
  if (useKv()) {
    return (await kv.get<SimulationStore>('newlook:simulations')) || {};
  }
  return readJsonFile<SimulationStore>(simulationsPath, {});
}

export async function saveSimulationsStore(store: SimulationStore) {
  if (useKv()) {
    await kv.set('newlook:simulations', store);
    return;
  }
  writeJsonFile(simulationsPath, store);
}
