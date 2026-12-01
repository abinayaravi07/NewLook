export type AuthUser = {
  id: number;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: number;
  preferredModel?: string;
};

export type PublicUser = {
  id: number;
  email: string;
  name: string;
  preferredModel?: string;
};

export type JwtUser = {
  id: number;
  email: string;
};

export type PersonaRecord = {
  id: string;
  name: string;
  role: string;
  focus: string;
  description: string;
  icon: string;
  avatarUrl?: string;
  focusColor: 'secondary' | 'error' | 'primary' | 'tertiary' | 'outline';
  selected?: boolean;
  isCustom?: boolean;
};

export type MemoryRecord = {
  id: string;
  topic: string;
  date: string;
  summary: string;
  relevance: 'Critical' | 'High' | 'Medium' | 'Low';
  industry?: string;
  simulationId?: string;
  createdAt: number;
};

export type SimulationStore = Record<string, any[]>;
export type PersonaStore = Record<string, PersonaRecord[]>;
export type MemoryStore = Record<string, MemoryRecord[]>;
