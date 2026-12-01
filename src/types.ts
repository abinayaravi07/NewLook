export type ViewMode =
  | 'landing'
  | 'dashboard'
  | 'login'
  | 'register'
  | 'step1-idea'
  | 'step2-board'
  | 'live-simulation'
  | 'sentiment'
  | 'report'
  | 'board-members'
  | 'memory-bank'
  | 'history'
  | 'settings';

export interface UserProfile {
  id: number | string;
  email: string;
  name: string;
  avatarUrl?: string;
  preferredModel?: string;
}

export interface Persona {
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
}

export interface MemoryItem {
  id: string;
  topic: string;
  date: string;
  summary: string;
  relevance: 'Critical' | 'High' | 'Medium' | 'Low';
  industry?: string;
  simulationId?: string;
  createdAt?: number;
}

export interface AgentDebateMessage {
  id: string;
  agentId: string;
  agentName: string;
  avatarUrl: string;
  riskBadge?: 'HIGH RISK' | 'MEDIUM RISK' | 'LOW RISK' | 'CRITICAL';
  timeAgo: string;
  message: string;
  isUserAgent?: boolean;
}

export interface CustomerSegment {
  name: string;
  size: 'Large' | 'Medium' | 'Moderate' | 'Small';
  icon: string;
  positivePct: number;
  neutralPct: number;
  negativePct: number;
  badgeText: string;
  badgeType: 'neutral' | 'positive' | 'negative';
}

export interface CommonConcern {
  title: string;
  tag: string;
  tagType: 'high-frequency' | 'critical-risk' | 'moderate';
  percentage: number;
  icon: string;
}

export interface MarketSentiment {
  avgPositivePct: number;
  promotersPct: number;
  passivesPct: number;
  detractorsPct: number;
  concerns: CommonConcern[];
  segments: CustomerSegment[];
}

export interface RiskItem {
  id: string;
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
  icon: string;
}

export interface RiskBreakdown {
  competitionPct: number;
  financialPct: number;
  customerPct: number;
  technicalPct: number;
  compliancePct: number;
}

export interface ExecutiveReport {
  overallRiskScore: number;
  riskStatus: 'HIGH RISK' | 'MEDIUM RISK' | 'LOW RISK';
  statusPill: string;
  statusPillColor: 'yellow' | 'red' | 'green';
  breakdown: RiskBreakdown;
  topRisks: RiskItem[];
  recommendation: string;
  confidenceLevelPct: number;
  rationale: string;
}

export interface Simulation {
  id: string;
  title: string;
  date: string;
  status: 'Completed' | 'In Progress' | 'Draft';
  idea: string;
  audience: string;
  industry: string;
  goal: string;
  activeAgentsCount: number;
  activeAgentLabels: string[];
  riskScore: number;
  riskSeverity: 'high' | 'medium' | 'low';
  engine?: 'gemini' | 'heuristic';
  model?: string;
  messages: AgentDebateMessage[];
  sentiment: MarketSentiment;
  report: ExecutiveReport;
}
