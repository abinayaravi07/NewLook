import { GoogleGenAI } from '@google/genai';
import type { MemoryRecord, PersonaRecord } from './types';

export const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

const PERSONA_AVATARS: Record<string, string> = {
  cfo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  competitor: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  customer: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
  cto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  marketing: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  compliance: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
  custom: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
};

export type SimulationRequestInput = {
  idea: string;
  audience?: string;
  industry?: string;
  goal?: string;
  selectedPersonas?: string[];
  personaDetails?: PersonaRecord[];
  memoryContext?: MemoryRecord[];
  apiKeyOverride?: string;
  model?: string;
};

export function hasConfiguredGeminiKey(apiKeyOverride?: string): boolean {
  const key = (apiKeyOverride || process.env.GEMINI_API_KEY || '').trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function getGenAI(apiKeyOverride?: string) {
  const apiKey = (apiKeyOverride || process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'newlook-strategy-platform',
      },
    },
  });
}

function clampPct(value: unknown, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function resolveAvatar(agentId?: string, agentName?: string): string {
  const key = `${agentId || ''} ${agentName || ''}`.toLowerCase();
  if (key.includes('cfo') || key.includes('financial')) return PERSONA_AVATARS.cfo;
  if (key.includes('competitor')) return PERSONA_AVATARS.competitor;
  if (key.includes('customer')) return PERSONA_AVATARS.customer;
  if (key.includes('cto') || key.includes('technology')) return PERSONA_AVATARS.cto;
  if (key.includes('market')) return PERSONA_AVATARS.marketing;
  if (key.includes('compliance') || key.includes('legal') || key.includes('audit')) return PERSONA_AVATARS.compliance;
  return PERSONA_AVATARS.custom;
}

function normalizeSimulationResult(raw: any, input: SimulationRequestInput, engine: 'gemini' | 'heuristic', modelUsed: string) {
  const riskScore = clampPct(raw?.riskScore, 68);
  const derivedStatus: 'HIGH RISK' | 'MEDIUM RISK' | 'LOW RISK' =
    riskScore >= 75 ? 'HIGH RISK' : riskScore >= 45 ? 'MEDIUM RISK' : 'LOW RISK';
  const riskStatus: 'HIGH RISK' | 'MEDIUM RISK' | 'LOW RISK' =
    raw?.riskStatus === 'HIGH RISK' || raw?.riskStatus === 'MEDIUM RISK' || raw?.riskStatus === 'LOW RISK'
      ? raw.riskStatus
      : derivedStatus;

  const statusPillColor: 'red' | 'yellow' | 'green' =
    riskStatus === 'HIGH RISK' && riskScore >= 85
      ? 'red'
      : riskStatus === 'LOW RISK'
      ? 'green'
      : 'yellow';

  const statusPill =
    typeof raw?.statusPill === 'string' && raw.statusPill.trim()
      ? raw.statusPill.trim().toUpperCase()
      : statusPillColor === 'red'
      ? 'HALT & RE-EVALUATE'
      : statusPillColor === 'green'
      ? 'STRONG GO SIGNAL'
      : 'PROCEED WITH CAUTION';

  const messages = Array.isArray(raw?.messages)
    ? raw.messages.map((m: any, idx: number) => ({
        id: m?.id || `m-${Date.now()}-${idx + 1}`,
        agentId: m?.agentId || `agent-${idx + 1}`,
        agentName: m?.agentName || `Board Reviewer ${idx + 1}`,
        avatarUrl: m?.avatarUrl || resolveAvatar(m?.agentId, m?.agentName),
        riskBadge: m?.riskBadge || undefined,
        timeAgo: m?.timeAgo || (idx === raw.messages.length - 1 ? 'Just now' : `${raw.messages.length - idx}m ago`),
        message: typeof m?.message === 'string' ? m.message : '',
        isUserAgent: Boolean(
          m?.isUserAgent ||
            String(m?.agentId || '').toLowerCase().includes('customer') ||
            String(m?.agentName || '').toLowerCase().includes('customer')
        ),
      }))
    : [];

  const promotersPct = clampPct(raw?.sentiment?.promotersPct ?? raw?.sentiment?.avgPositivePct, 58);
  const passivesPct = clampPct(raw?.sentiment?.passivesPct, 25);
  const detractorsPct = Math.max(0, 100 - Math.min(100, promotersPct + passivesPct));
  const adjustedPassives = Math.max(0, 100 - promotersPct - detractorsPct);

  const concerns = Array.isArray(raw?.sentiment?.concerns) && raw.sentiment.concerns.length
    ? raw.sentiment.concerns.map((c: any) => ({
        title: c?.title || 'Market adoption friction',
        tag: c?.tag || 'HIGH FREQUENCY',
        tagType: c?.tagType === 'critical-risk' ? 'critical-risk' : 'high-frequency',
        percentage: clampPct(c?.percentage, 70),
        icon: c?.icon || (c?.tagType === 'critical-risk' ? 'lock' : 'trending_up'),
      }))
    : [
        { title: 'Unit economics & CAC', tag: 'HIGH FREQUENCY', tagType: 'high-frequency', percentage: 72, icon: 'trending_up' },
        { title: 'Competitive differentiation', tag: 'CRITICAL RISK', tagType: 'critical-risk', percentage: 78, icon: 'warning' },
      ];

  const segments = Array.isArray(raw?.sentiment?.segments) && raw.sentiment.segments.length
    ? raw.sentiment.segments.map((seg: any) => {
        const pos = clampPct(seg?.positivePct, 45);
        const neu = clampPct(seg?.neutralPct, 35);
        const neg = Math.max(0, 100 - Math.min(100, pos + neu));
        const badgeType =
          seg?.badgeType === 'positive' || seg?.badgeType === 'negative' || seg?.badgeType === 'neutral'
            ? seg.badgeType
            : pos >= neg && pos >= neu
            ? 'positive'
            : neg > pos
            ? 'negative'
            : 'neutral';
        return {
          name: seg?.name || 'Core Buyers',
          size: seg?.size || 'Medium',
          icon: seg?.icon || 'group',
          positivePct: pos,
          neutralPct: neu,
          negativePct: neg,
          badgeText: seg?.badgeText || (badgeType === 'positive' ? `${pos}% Positive` : badgeType === 'negative' ? `${neg}% Negative` : `${neu}% Neutral`),
          badgeType,
        };
      })
    : [];

  return {
    engine,
    model: modelUsed,
    messages,
    riskScore,
    riskStatus,
    statusPill,
    statusPillColor,
    breakdown: {
      competitionPct: clampPct(raw?.breakdown?.competitionPct, 72),
      financialPct: clampPct(raw?.breakdown?.financialPct, 64),
      customerPct: clampPct(raw?.breakdown?.customerPct, 48),
      technicalPct: clampPct(raw?.breakdown?.technicalPct, 38),
      compliancePct: clampPct(raw?.breakdown?.compliancePct, 34),
    },
    topRisks: Array.isArray(raw?.topRisks)
      ? raw.topRisks.map((r: any, idx: number) => ({
          id: r?.id || `risk-${idx + 1}`,
          title: r?.title || `Strategic Risk ${idx + 1}`,
          description: r?.description || '',
          severity: r?.severity === 'high' || r?.severity === 'low' ? r.severity : 'medium',
          icon: r?.icon || 'warning',
        }))
      : [],
    recommendation:
      typeof raw?.recommendation === 'string' && raw.recommendation.trim()
        ? raw.recommendation
        : '"Validate core willingness-to-pay with a 50-user pilot before committing full acquisition spend."',
    confidenceLevelPct: clampPct(raw?.confidenceLevelPct, 89),
    rationale:
      typeof raw?.rationale === 'string' && raw.rationale.trim()
        ? raw.rationale
        : `Assessment reflects ${input.industry || 'SaaS'} competitive density, target buyer onboarding friction, and unit economics constraints.`,
    sentiment: {
      avgPositivePct: promotersPct,
      promotersPct,
      passivesPct: adjustedPassives,
      detractorsPct,
      concerns,
      segments,
    },
  };
}

function buildHeuristicSimulation(input: SimulationRequestInput) {
  const idea = input.idea.trim();
  const shortIdea = idea.length > 72 ? `${idea.slice(0, 69)}...` : idea;
  const industry = (input.industry || 'SaaS').trim();
  const audience = (input.audience || 'Early adopter buyers').trim();
  const goal = (input.goal || 'Sustainable ARR growth').trim();
  const lower = `${idea} ${industry} ${audience} ${goal}`.toLowerCase();

  const isFintech = lower.includes('fin') || lower.includes('pay') || lower.includes('bank') || lower.includes('crypto');
  const isHealth = lower.includes('health') || lower.includes('med') || lower.includes('clinic');
  const isEdTech = lower.includes('ed') || lower.includes('student') || lower.includes('study') || lower.includes('learn');
  const isAI = lower.includes('ai') || lower.includes('llm') || lower.includes('agent') || lower.includes('automation');
  const hasMoatKeyword = lower.includes('proprietary') || lower.includes('marketplace') || lower.includes('hardware') || lower.includes('patent');

  const competitionPct = hasMoatKeyword ? 58 : isAI ? 84 : 72;
  const financialPct = isFintech ? 74 : isEdTech ? 68 : 60;
  const customerPct = lower.includes('enterprise') ? 62 : 46;
  const technicalPct = isAI ? 54 : 38;
  const compliancePct = isFintech || isHealth ? 86 : isEdTech ? 44 : 30;

  const riskScore = Math.round(
    (competitionPct * 0.28 + financialPct * 0.24 + customerPct * 0.18 + technicalPct * 0.15 + compliancePct * 0.15)
  );

  const activePersonas: PersonaRecord[] =
    input.personaDetails && input.personaDetails.length
      ? input.personaDetails
      : (input.selectedPersonas || ['Chief Financial Officer', 'Competitor CEO', 'Target Customer', 'Chief Technology Officer']).map(
          (name, idx) => ({
            id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            name,
            role: `${name} Agent`,
            focus: 'Focus: Strategic evaluation',
            description: 'Evaluates proposal feasibility and risks.',
            icon: 'smart_toy',
            focusColor: idx === 0 ? 'secondary' : 'primary',
            selected: true,
          })
        );

  const memoryHint =
    input.memoryContext && input.memoryContext.length > 0
      ? ` Prior board memory ("${input.memoryContext[0].topic}") reinforces tightening retention loops early.`
      : '';

  const messages = activePersonas.map((persona, idx) => {
    const pLower = `${persona.id} ${persona.name} ${persona.role}`.toLowerCase();
    let msg = '';
    let riskBadge: string | undefined;

    if (pLower.includes('cfo') || pLower.includes('financ')) {
      riskBadge = financialPct >= 65 ? 'HIGH RISK' : 'MEDIUM RISK';
      msg = `"To hit '${goal}' in ${industry}, gross margin after inference and support costs needs to stay above 70%. For '${shortIdea}', paid CAC for ${audience} can easily outpace first-quarter payback unless you lock in annual or usage-tiered pricing."`;
    } else if (pLower.includes('competitor')) {
      riskBadge = competitionPct >= 75 ? 'HIGH RISK' : undefined;
      msg = `"As a rival in ${industry}, the core workflow behind '${shortIdea}' can be bundled into an incumbent suite inside two quarters. Your durable defense must come from proprietary workflow data or distribution lock-in, not UI polish alone."`;
    } else if (pLower.includes('customer')) {
      msg = `"Speaking as ${audience}, I already juggle multiple tools. I will switch for '${shortIdea}' only if onboarding takes under 5 minutes and delivers measurable ROI against '${goal}' within week one."`;
    } else if (pLower.includes('cto') || pLower.includes('tech')) {
      msg = `"Technically, shipping an MVP for '${shortIdea}' is straightforward, but scaling reliably in ${industry} requires deterministic guardrails, latency budgets under 1.5s, and clean data isolation from day one."`;
    } else if (pLower.includes('market')) {
      msg = `"Positioning '${shortIdea}' around '${goal}' for ${audience} needs a sharper wedge. Lead with one painful weekly bottleneck rather than a broad platform pitch so organic referrals compound."`;
    } else if (pLower.includes('compliance') || pLower.includes('legal') || pLower.includes('audit')) {
      riskBadge = compliancePct >= 65 ? 'CRITICAL' : 'MEDIUM RISK';
      msg = `"In ${industry}, handling ${audience} data triggers strict consent, retention, and audit trail obligations. Bake zero-retention vendor terms and explicit user permissions into the v1 architecture before onboarding pilot cohorts."`;
    } else {
      msg = `"From the ${persona.name} perspective (${persona.focus.replace(/^Focus:\s*/i, '')}): '${shortIdea}' shows promise for ${audience}, provided you validate the hardest risk assumption before scaling spend.${memoryHint}"`;
    }

    return {
      id: `m-${Date.now()}-${idx + 1}`,
      agentId: persona.id,
      agentName: persona.role || persona.name,
      avatarUrl: persona.avatarUrl || resolveAvatar(persona.id, persona.name),
      riskBadge,
      timeAgo: idx === activePersonas.length - 1 ? 'Now' : `${activePersonas.length - idx}m ago`,
      message: msg,
      isUserAgent: pLower.includes('customer'),
    };
  });

  const promotersPct = riskScore >= 80 ? 48 : riskScore >= 65 ? 60 : 72;
  const passivesPct = 24;
  const detractorsPct = 100 - promotersPct - passivesPct;

  const topRisks = [
    {
      id: 'r1',
      title: competitionPct >= 75 ? 'Feature Commoditization & Incumbent Bundling' : 'Competitive Positioning Pressure',
      description: `Incumbents in ${industry} can replicate standalone workflows rapidly unless ${shortIdea} builds proprietary data or workflow lock-in.`,
      severity: competitionPct >= 75 ? 'high' : 'medium',
      icon: 'warning',
    },
    {
      id: 'r2',
      title: isFintech || isHealth ? 'Regulatory & Data Governance Exposure' : 'Acquisition Cost vs. Willingness to Pay',
      description:
        isFintech || isHealth
          ? `Operating in ${industry} demands early compliance controls, data residency guarantees, and verifiable audit logs.`
          : `Converting ${audience} into retained paying accounts toward '${goal}' requires proving tangible ROI before trial expiration.`,
      severity: isFintech || isHealth || financialPct >= 70 ? 'high' : 'medium',
      icon: isFintech || isHealth ? 'gavel' : 'trending_down',
    },
  ];

  return normalizeSimulationResult(
    {
      messages,
      riskScore,
      breakdown: { competitionPct, financialPct, customerPct, technicalPct, compliancePct },
      topRisks,
      recommendation: `"Launch a time-boxed 4-week pilot with 30-50 ${audience} users focused on a single measurable outcome before scaling paid acquisition."`,
      confidenceLevelPct: 88,
      rationale: `Evaluated across ${activePersonas.length} board perspectives in ${industry}. Highest leverage comes from reducing ${
        competitionPct >= financialPct ? 'competitive replication risk' : 'CAC payback period'
      } while validating retention on early cohorts.${memoryHint}`,
      sentiment: {
        avgPositivePct: promotersPct,
        promotersPct,
        passivesPct,
        detractorsPct,
        concerns: [
          {
            title: 'Pricing & ROI clarity',
            tag: 'HIGH FREQUENCY',
            tagType: 'high-frequency',
            percentage: Math.min(92, financialPct + 10),
            icon: 'trending_up',
          },
          {
            title: isFintech || isHealth ? 'Compliance & trust' : 'Switching friction',
            tag: 'CRITICAL RISK',
            tagType: 'critical-risk',
            percentage: Math.min(95, Math.max(compliancePct, competitionPct)),
            icon: 'lock',
          },
        ],
        segments: [
          {
            name: `Core ${audience.split(',')[0].trim() || 'Adopters'}`,
            size: 'Large',
            icon: 'groups',
            positivePct: promotersPct,
            neutralPct: passivesPct,
            negativePct: detractorsPct,
            badgeText: `${promotersPct}% Positive`,
            badgeType: promotersPct >= 55 ? 'positive' : 'neutral',
          },
          {
            name: 'Price-Sensitive Buyers',
            size: 'Medium',
            icon: 'savings',
            positivePct: 30,
            neutralPct: 45,
            negativePct: 25,
            badgeText: '45% Neutral',
            badgeType: 'neutral',
          },
          {
            name: 'Enterprise Stakeholders',
            size: 'Moderate',
            icon: 'domain',
            positivePct: isFintech || isHealth ? 25 : 42,
            neutralPct: 33,
            negativePct: isFintech || isHealth ? 42 : 25,
            badgeText: isFintech || isHealth ? '42% Negative' : '42% Positive',
            badgeType: isFintech || isHealth ? 'negative' : 'positive',
          },
        ],
      },
    },
    input,
    'heuristic',
    'newlook-heuristic-v2'
  );
}

export async function runSimulation(input: SimulationRequestInput) {
  const ai = getGenAI(input.apiKeyOverride);
  const modelToUse = input.model || DEFAULT_GEMINI_MODEL;

  if (ai) {
    const personaDescriptions =
      input.personaDetails && input.personaDetails.length
        ? input.personaDetails.map((p) => `- ${p.name} (${p.role}): ${p.focus}. ${p.description}`).join('\n')
        : (input.selectedPersonas || ['CFO', 'Competitor CEO', 'Target Customer', 'CTO']).join(', ');

    const memorySection =
      input.memoryContext && input.memoryContext.length
        ? `\nOrganizational Memory Bank (apply these past learnings):\n${input.memoryContext
            .slice(0, 5)
            .map((m) => `- [${m.relevance}] ${m.topic}: ${m.summary}`)
            .join('\n')}\n`
        : '';

    const prompt = `
You are the moderator of the "NewLook AI Review Board", an enterprise AI strategy simulation platform.
Stress-test the following business idea from the selected executive perspectives:

Business Idea: "${input.idea}"
Target Audience: "${input.audience || 'General consumers'}"
Industry: "${input.industry || 'General SaaS/Tech'}"
Primary Goal: "${input.goal || 'Growth and profit'}"
Selected Board Personas:
${personaDescriptions}
${memorySection}
Analyze this idea thoroughly and return ONLY valid JSON with:
1. "messages": An array containing one sharp, specific debate comment per selected persona (each having: "agentId", "agentName", "riskBadge" ("HIGH RISK", "MEDIUM RISK", "CRITICAL", or null), "timeAgo", "message", "isUserAgent" boolean).
2. "riskScore": Integer 1-100 (higher = higher risk).
3. "riskStatus": "HIGH RISK", "MEDIUM RISK", or "LOW RISK".
4. "statusPill": Short action directive e.g. "PROCEED WITH CAUTION", "STRONG GO SIGNAL", or "HALT & RE-EVALUATE".
5. "breakdown": Object with integer percentages (0-100) for "competitionPct", "financialPct", "customerPct", "technicalPct", "compliancePct".
6. "topRisks": Array of 2-3 risks with "title", "description", "severity" ("high"|"medium"|"low"), "icon".
7. "recommendation": 1-2 clear executive sentences in quotes.
8. "confidenceLevelPct": Integer 70-98.
9. "rationale": Detailed rationale explaining the verdict.
10. "sentiment": {
    "avgPositivePct": integer 0-100,
    "promotersPct": integer 0-100,
    "passivesPct": integer 0-100,
    "detractorsPct": integer 0-100,
    "concerns": Array of 2 items ("title", "tag", "tagType" ("high-frequency"|"critical-risk"), "percentage", "icon"),
    "segments": Array of 3 customer segments ("name", "size" ("Large"|"Medium"|"Moderate"|"Small"), "icon", "positivePct", "neutralPct", "negativePct", "badgeText", "badgeType" ("positive"|"neutral"|"negative"))
}
`;

    try {
      const response = await ai.models.generateContent({
        model: modelToUse,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.7,
        },
      });

      const text = response.text?.trim() || '';
      if (text) {
        const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        const parsed = JSON.parse(cleaned);
        return normalizeSimulationResult(parsed, input, 'gemini', modelToUse);
      }
    } catch (err) {
      console.warn('Gemini simulation call failed, falling back to heuristic engine:', (err as Error)?.message || err);
    }
  }

  return buildHeuristicSimulation(input);
}

export async function* streamSimulationEvents(input: SimulationRequestInput) {
  yield {
    type: 'phase',
    phase: 1,
    progress: 18,
    label: 'Phase 1: Framing Strategy & Retrieving Memory Context',
  };

  const result = await runSimulation(input);

  yield {
    type: 'phase',
    phase: 2,
    progress: 35,
    label: `Phase 2: Convening ${result.messages.length} AI Board Personas`,
  };

  const total = Math.max(1, result.messages.length);
  for (let i = 0; i < result.messages.length; i++) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const progress = Math.min(88, Math.round(35 + ((i + 1) / total) * 50));
    yield {
      type: 'message',
      progress,
      label: `Phase 2: ${result.messages[i].agentName} weighed in`,
      message: result.messages[i],
    };
  }

  yield {
    type: 'phase',
    phase: 3,
    progress: 94,
    label: 'Phase 3: Synthesizing Risk Matrix & Market Sentiment',
  };

  await new Promise((resolve) => setTimeout(resolve, 250));

  yield {
    type: 'complete',
    progress: 100,
    label: 'Phase 3: Synthesis Complete',
    simulationData: result,
  };
}

export async function answerFollowUp(params: {
  simulation: {
    idea: string;
    audience?: string;
    industry?: string;
    goal?: string;
    messages?: any[];
  };
  question: string;
  targetAgentName?: string;
  apiKeyOverride?: string;
  model?: string;
}) {
  const { simulation, question, targetAgentName, apiKeyOverride, model } = params;
  const ai = getGenAI(apiKeyOverride);
  const modelToUse = model || DEFAULT_GEMINI_MODEL;
  const responder = targetAgentName || 'CFO Agent';

  if (ai) {
    const historySnippet = (simulation.messages || [])
      .slice(-6)
      .map((m) => `${m.agentName}: ${m.message}`)
      .join('\n');

    const prompt = `
You are ${responder} on the NewLook AI Review Board.
Business Idea: "${simulation.idea}"
Industry: "${simulation.industry || 'SaaS'}"
Audience: "${simulation.audience || 'General'}"
Goal: "${simulation.goal || 'Growth'}"

Recent Board Debate:
${historySnippet}

The founder asks: "${question}"

Respond in character as ${responder} in 2-4 crisp, actionable sentences. Return JSON:
{ "agentName": "${responder}", "riskBadge": "HIGH RISK" | "MEDIUM RISK" | null, "reply": "..." }
`;

    try {
      const response = await ai.models.generateContent({
        model: modelToUse,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.65,
        },
      });
      const text = response.text?.trim() || '';
      if (text) {
        const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        const parsed = JSON.parse(cleaned);
        return {
          id: `m-${Date.now()}-followup`,
          agentId: responder.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          agentName: parsed.agentName || responder,
          avatarUrl: resolveAvatar(responder, responder),
          riskBadge: parsed.riskBadge || undefined,
          timeAgo: 'Just now',
          message: `"${String(parsed.reply || '').replace(/^"|"$/g, '')}"`,
          isUserAgent: false,
          engine: 'gemini',
        };
      }
    } catch (err) {
      console.warn('Gemini follow-up failed, using heuristic response:', (err as Error)?.message || err);
    }
  }

  const qLower = question.toLowerCase();
  let reply = `Addressing "${question.slice(0, 60)}": run a focused experiment with ${simulation.audience || 'target users'} in ${simulation.industry || 'your market'} and measure activation and 30-day retention before expanding budget.`;
  let riskBadge: string | undefined;

  if (qLower.includes('price') || qLower.includes('pricing') || qLower.includes('cost') || qLower.includes('freemium')) {
    riskBadge = 'MEDIUM RISK';
    reply = `If you introduce a constrained free tier for '${simulation.idea.slice(0, 40)}', cap compute usage strictly and gate team/export workflows behind a $19-$29/mo pro plan so CAC payback stays under 4 months.`;
  } else if (qLower.includes('compet') || qLower.includes('moat') || qLower.includes('rival')) {
    riskBadge = 'HIGH RISK';
    reply = `To defend against incumbents in ${simulation.industry || 'the market'}, capture proprietary workflow feedback loops and user-specific history that generic AI tools cannot easily replicate.`;
  } else if (qLower.includes('privacy') || qLower.includes('gdpr') || qLower.includes('legal') || qLower.includes('compliance')) {
    riskBadge = 'CRITICAL';
    reply = `Use zero-data-retention API agreements, explicit consent screens, and encrypted per-tenant storage from day one to satisfy enterprise security reviews in ${simulation.industry || 'your sector'}.`;
  }

  return {
    id: `m-${Date.now()}-followup`,
    agentId: responder.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    agentName: responder,
    avatarUrl: resolveAvatar(responder, responder),
    riskBadge,
    timeAgo: 'Just now',
    message: `"${reply}"`,
    isUserAgent: false,
    engine: 'heuristic',
  };
}

export function extractMemoryFromSimulation(simulation: any): MemoryRecord {
  const riskScore = Number(simulation?.riskScore ?? 68);
  const relevance: MemoryRecord['relevance'] =
    riskScore >= 85 ? 'Critical' : riskScore >= 65 ? 'High' : riskScore >= 45 ? 'Medium' : 'Low';
  const topRiskTitle = simulation?.report?.topRisks?.[0]?.title || 'Strategic Risk Assessment';
  const recommendation = String(simulation?.report?.recommendation || '').replace(/^"|"$/g, '');
  return {
    id: `mem-${simulation?.id || Date.now()}`,
    topic: `${simulation?.industry || 'Strategy'}: ${topRiskTitle}`,
    date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    summary: recommendation || `Evaluated "${simulation?.title || 'Strategy'}" (${riskScore}/100 risk).`,
    relevance,
    industry: simulation?.industry,
    simulationId: simulation?.id,
    createdAt: Date.now(),
  };
}
