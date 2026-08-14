export type AuthUser = {
  id: number;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: number;
};

export type SimulationStore = Record<string, any[]>;

export type JwtUser = {
  id: number;
  email: string;
};
