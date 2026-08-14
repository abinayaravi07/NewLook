import express from "express";
import path from "path";
import fs from "fs";
import os from "os";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Persist auth and simulation data outside the Vite project root so file saves do not trigger endless reload loops.
const dataDir = path.join(os.homedir(), '.newlook-data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const usersPath = path.join(dataDir, 'users.json');
const simulationsPath = path.join(dataDir, 'simulations.json');

type AuthUserRecord = {
  id: number;
  email: string;
  name?: string;
  passwordHash: string;
  createdAt: number;
};

type SimulationStore = Record<string, any[]>;

function loadUsers(): AuthUserRecord[] {
  try {
    if (!fs.existsSync(usersPath)) return [];
    const raw = fs.readFileSync(usersPath, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveUsers(users: AuthUserRecord[]) {
  fs.writeFileSync(usersPath, JSON.stringify(users, null, 2), 'utf-8');
}

function loadSimulationStore(): SimulationStore {
  try {
    if (!fs.existsSync(simulationsPath)) return {};
    const raw = fs.readFileSync(simulationsPath, 'utf-8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveSimulationStore(store: SimulationStore) {
  fs.writeFileSync(simulationsPath, JSON.stringify(store, null, 2), 'utf-8');
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

type AuthenticatedRequest = express.Request & {
  user?: {
    id: number;
    email: string;
  };
};

function createUser(email: string, password: string, name?: string) {
  const users = loadUsers();
  const passwordHash = bcrypt.hashSync(password, 10);
  const normalizedEmail = email.toLowerCase();
  const safeName = (name || normalizedEmail.split('@')[0]).trim() || normalizedEmail.split('@')[0];
  const nextId = users.length ? Math.max(...users.map((user) => user.id)) + 1 : 1;
  const record: AuthUserRecord = { id: nextId, email: normalizedEmail, name: safeName, passwordHash, createdAt: Date.now() };
  users.push(record);
  saveUsers(users);
  return { id: record.id, email: record.email, name: safeName };
}

function findUserByEmail(email: string) {
  const users = loadUsers();
  return users.find((user) => user.email === email.toLowerCase()) || null;
}

function findUserById(id: number) {
  const users = loadUsers();
  return users.find((user) => user.id === id) || null;
}

function generateToken(user: { id: number; email: string }) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
}

function requireAuth(req: AuthenticatedRequest, res: express.Response, next: express.NextFunction) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  const token = auth.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { id: number; email: string };
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Authentication endpoints
app.post('/api/register', (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const existing = findUserByEmail(email);
    if (existing) return res.status(409).json({ error: 'User already exists' });
    const user = createUser(email, password, name);
    const token = generateToken(user as any);
    return res.json({ success: true, token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (err: any) {
    console.error('Register error', err);
    return res.status(500).json({ error: err?.message || 'Failed to register' });
  }
});

app.post('/api/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const user = findUserByEmail(email);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const matches = bcrypt.compareSync(password, user.passwordHash);
    if (!matches) return res.status(401).json({ error: 'Invalid credentials' });
    const token = generateToken({ id: user.id, email: user.email });
    return res.json({
      success: true,
      token,
      user: { id: user.id, email: user.email, name: user.name || user.email.split('@')[0] },
    });
  } catch (err: any) {
    console.error('Login error', err);
    return res.status(500).json({ error: err?.message || 'Failed to login' });
  }
});

app.get('/api/me', requireAuth, (req: AuthenticatedRequest, res) => {
  const user = findUserById(Number(req.user?.id));
  if (!user) return res.status(404).json({ error: 'User not found' });
  return res.json({
    user: { id: user.id, email: user.email, name: user.name || user.email.split('@')[0] },
  });
});

app.post('/api/logout', (_req, res) => {
  return res.json({ success: true });
});

app.get('/api/simulations', requireAuth, (req: AuthenticatedRequest, res) => {
  const store = loadSimulationStore();
  const userId = String(req.user?.id ?? '');
  return res.json({ success: true, simulations: store[userId] || [] });
});

app.post('/api/simulations', requireAuth, (req: AuthenticatedRequest, res) => {
  const { simulations } = req.body || {};
  const store = loadSimulationStore();
  const userId = String(req.user?.id ?? '');
  const nextSimulations = Array.isArray(simulations) ? simulations : [];
  store[userId] = nextSimulations;
  saveSimulationStore(store);
  return res.json({ success: true, simulations: nextSimulations });
});

// Server-side Gemini AI setup
const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API Endpoint for running AI Review Board simulation
app.post("/api/simulate", requireAuth, async (req, res) => {
  try {
    const { idea, audience, industry, goal, selectedPersonas } = req.body;

    if (!idea) {
      return res.status(400).json({ error: "Idea description is required" });
    }

    const ai = getGenAI();

    // If Gemini key is available, generate custom insights via Gemini 3.6 Flash
    if (ai) {
      const prompt = `
You are the moderator of the "NewLook AI Review Board", an enterprise AI strategy simulation platform.
Stress-test the following business idea from multiple executive perspectives:

Business Idea: "${idea}"
Target Audience: "${audience || "General consumers"}"
Industry: "${industry || "General SaaS/Tech"}"
Primary Goal: "${goal || "Growth and profit"}"
Selected Board Personas: ${JSON.stringify(selectedPersonas || ["CFO", "Competitor CEO", "Target Customer", "CTO"])}

Analyze this idea thoroughly and generate a JSON object with:
1. "messages": An array of 3 to 5 realistic board agent debate comments (each item having: "agentId", "agentName", "riskBadge" (optional "HIGH RISK" or null), "timeAgo", "message"). Make their criticisms sharp, realistic, and insightful.
2. "riskScore": An integer overall risk score from 1 to 100 (higher means higher risk).
3. "riskStatus": Either "HIGH RISK", "MEDIUM RISK", or "LOW RISK".
4. "statusPill": Short action directive e.g. "PROCEED WITH CAUTION", "STRONG BUY", or "HALT & RE-EVALUATE".
5. "breakdown": Object with percentages (0-100) for "competitionPct", "financialPct", "customerPct", "technicalPct", "compliancePct".
6. "topRisks": Array of 2 to 3 risks with "title", "description", "severity" ("high"|"medium"|"low").
7. "recommendation": One or two clear executive sentences in quotes e.g. "Run a limited pilot with 50-100 users before full deployment."
8. "confidenceLevelPct": Integer 70-98.
9. "rationale": Detailed rationale explaining why.
10. "sentiment": Object containing:
    - "avgPositivePct": integer 0-100
    - "promotersPct": integer 0-100
    - "passivesPct": integer 0-100
    - "detractorsPct": integer 0-100
    - "concerns": Array of 2 concerns ("title", "tag" like "HIGH FREQUENCY" or "CRITICAL RISK", "percentage")
    - "segments": Array of 3 customer segments ("name", "size", "badgeText", "positivePct", "neutralPct", "negativePct")

Return ONLY valid JSON matching this structure.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.7,
        },
      });

      const text = response.text?.trim() || "";
      if (text) {
        const parsed = JSON.parse(text);
        return res.json({ success: true, simulationData: parsed });
      }
    }

    // Fallback if AI key is absent or empty: generate dynamic contextual fallback data
    const isEdTech = (industry || "").toLowerCase().includes("ed");
    const isFintech = (industry || "").toLowerCase().includes("fin");

    const fallbackResponse = {
      messages: [
        {
          id: `m-${Date.now()}-1`,
          agentId: "cfo",
          agentName: "CFO Agent",
          avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
          riskBadge: "HIGH RISK",
          timeAgo: "2m ago",
          message: `"The proposed unit economics for '${idea.slice(0, 40)}...' may face margin compression in year 1 due to user acquisition costs exceeding $45/user."`
        },
        {
          id: `m-${Date.now()}-2`,
          agentId: "competitor",
          agentName: "Competitor CEO Agent",
          avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
          timeAgo: "1m ago",
          message: `"Incumbents in the ${industry || "SaaS"} space can replicate this core feature within 3-6 months. Strategic moat relies heavily on early network effects."`
        },
        {
          id: `m-${Date.now()}-3`,
          agentId: "customer",
          agentName: "Target Customer Agent",
          avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
          timeAgo: "Now",
          message: `"For ${audience || "target buyers"}, value perception hinges on immediate onboarding ease and tangible ROI metrics within the first 14 days."`,
          isUserAgent: true
        }
      ],
      riskScore: isFintech ? 88 : isEdTech ? 78 : 68,
      riskStatus: "HIGH RISK",
      statusPill: "PROCEED WITH CAUTION",
      statusPillColor: "yellow",
      breakdown: {
        competitionPct: 82,
        financialPct: 65,
        customerPct: 45,
        technicalPct: 35,
        compliancePct: 30
      },
      topRisks: [
        {
          id: "r1",
          title: "Intense Competition",
          description: "Rapid market saturation indicates high probability of feature commoditization within 6 months.",
          severity: "high",
          icon: "warning"
        },
        {
          id: "r2",
          title: "Pricing Sensitivity",
          description: "Target demographic shows drop-off at proposed price points without freemium tier incentives.",
          severity: "medium",
          icon: "trending_down"
        }
      ],
      recommendation: `"Run a focused pilot program with 50-100 beta customers before committing to large-scale marketing campaigns."`,
      confidenceLevelPct: 92,
      rationale: "Validated historical analog models indicate that controlled beta cohorts reveal essential telemetry regarding viral retention and organic conversion rates.",
      sentiment: {
        avgPositivePct: 62,
        promotersPct: 62,
        passivesPct: 23,
        detractorsPct: 15,
        concerns: [
          {
            title: "Price points",
            tag: "HIGH FREQUENCY",
            tagType: "high-frequency",
            percentage: 75,
            icon: "trending_up"
          },
          {
            title: "Data privacy",
            tag: "CRITICAL RISK",
            tagType: "critical-risk",
            percentage: 82,
            icon: "lock"
          }
        ],
        segments: [
          {
            name: "Primary Segment",
            size: "Large",
            icon: "school",
            positivePct: 20,
            neutralPct: 65,
            negativePct: 15,
            badgeText: "65% Neutral",
            badgeType: "neutral"
          },
          {
            name: "Premium Buyers",
            size: "Medium",
            icon: "workspace_premium",
            positivePct: 80,
            neutralPct: 15,
            negativePct: 5,
            badgeText: "80% Positive",
            badgeType: "positive"
          },
          {
            name: "Enterprise Decision Makers",
            size: "Moderate",
            icon: "family_restroom",
            positivePct: 20,
            neutralPct: 40,
            negativePct: 40,
            badgeText: "40% Negative",
            badgeType: "negative"
          }
        ]
      }
    };

    return res.json({ success: true, simulationData: fallbackResponse });
  } catch (error: any) {
    console.error("Simulation error:", error);
    return res.status(500).json({ error: error.message || "Failed to process simulation" });
  }
});

async function startServer() {
  // API routes first
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "NewLook AI Platform" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`NewLook server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
