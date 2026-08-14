import { GoogleGenAI } from '@google/genai';

function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'newlook-vercel',
      },
    },
  });
}

export async function runSimulation(input: {
  idea: string;
  audience?: string;
  industry?: string;
  goal?: string;
  selectedPersonas?: string[];
}) {
  const { idea, audience, industry, goal, selectedPersonas } = input;
  const ai = getGenAI();

  if (ai) {
    const prompt = `
You are the moderator of the "NewLook AI Review Board", an enterprise AI strategy simulation platform.
Stress-test the following business idea from multiple executive perspectives:

Business Idea: "${idea}"
Target Audience: "${audience || 'General consumers'}"
Industry: "${industry || 'General SaaS/Tech'}"
Primary Goal: "${goal || 'Growth and profit'}"
Selected Board Personas: ${JSON.stringify(selectedPersonas || ['CFO', 'Competitor CEO', 'Target Customer', 'CTO'])}

Analyze this idea thoroughly and generate a JSON object with:
1. "messages": An array of 3 to 5 realistic board agent debate comments (each item having: "agentId", "agentName", "riskBadge" (optional "HIGH RISK" or null), "timeAgo", "message").
2. "riskScore": An integer overall risk score from 1 to 100.
3. "riskStatus": Either "HIGH RISK", "MEDIUM RISK", or "LOW RISK".
4. "statusPill": Short action directive.
5. "breakdown": Object with percentages for "competitionPct", "financialPct", "customerPct", "technicalPct", "compliancePct".
6. "topRisks": Array of 2 to 3 risks with "title", "description", "severity".
7. "recommendation": One or two clear executive sentences in quotes.
8. "confidenceLevelPct": Integer 70-98.
9. "rationale": Detailed rationale explaining why.
10. "sentiment": Object containing the market sentiment breakdown.

Return ONLY valid JSON matching this structure.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.7,
      },
    });

    const text = response.text?.trim() || '';
    if (text) {
      return JSON.parse(text);
    }
  }

  const isEdTech = (industry || '').toLowerCase().includes('ed');
  const isFintech = (industry || '').toLowerCase().includes('fin');

  return {
    messages: [
      {
        id: `m-${Date.now()}-1`,
        agentId: 'cfo',
        agentName: 'CFO Agent',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        riskBadge: 'HIGH RISK',
        timeAgo: '2m ago',
        message: `"The proposed unit economics for '${idea.slice(0, 40)}...' may face margin compression in year 1 due to user acquisition costs exceeding $45/user."`,
      },
      {
        id: `m-${Date.now()}-2`,
        agentId: 'competitor',
        agentName: 'Competitor CEO Agent',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        timeAgo: '1m ago',
        message: `"Incumbents in the ${industry || 'SaaS'} space can replicate this core feature within 3-6 months. Strategic moat relies heavily on early network effects."`,
      },
      {
        id: `m-${Date.now()}-3`,
        agentId: 'customer',
        agentName: 'Target Customer Agent',
        avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
        timeAgo: 'Now',
        message: `"For ${audience || 'target buyers'}, value perception hinges on immediate onboarding ease and tangible ROI metrics within the first 14 days."`,
        isUserAgent: true,
      },
    ],
    riskScore: isFintech ? 88 : isEdTech ? 78 : 68,
    riskStatus: 'HIGH RISK',
    statusPill: 'PROCEED WITH CAUTION',
    statusPillColor: 'yellow',
    breakdown: {
      competitionPct: 82,
      financialPct: 65,
      customerPct: 45,
      technicalPct: 35,
      compliancePct: 30,
    },
    topRisks: [
      {
        id: 'r1',
        title: 'Intense Competition',
        description: 'Rapid market saturation indicates high probability of feature commoditization within 6 months.',
        severity: 'high',
        icon: 'warning',
      },
      {
        id: 'r2',
        title: 'Pricing Sensitivity',
        description: 'Target demographic shows drop-off at proposed price points without freemium tier incentives.',
        severity: 'medium',
        icon: 'trending_down',
      },
    ],
    recommendation: '"Run a focused pilot program with 50-100 beta customers before committing to large-scale marketing campaigns."',
    confidenceLevelPct: 92,
    rationale: 'Validated historical analog models indicate that controlled beta cohorts reveal essential telemetry regarding viral retention and organic conversion rates.',
    sentiment: {
      avgPositivePct: 62,
      promotersPct: 62,
      passivesPct: 23,
      detractorsPct: 15,
      concerns: [
        {
          title: 'Price points',
          tag: 'HIGH FREQUENCY',
          tagType: 'high-frequency',
          percentage: 75,
          icon: 'trending_up',
        },
        {
          title: 'Data privacy',
          tag: 'CRITICAL RISK',
          tagType: 'critical-risk',
          percentage: 82,
          icon: 'lock',
        },
      ],
      segments: [
        {
          name: 'Primary Segment',
          size: 'Large',
          icon: 'school',
          positivePct: 20,
          neutralPct: 65,
          negativePct: 15,
          badgeText: '65% Neutral',
          badgeType: 'neutral',
        },
        {
          name: 'Premium Buyers',
          size: 'Medium',
          icon: 'workspace_premium',
          positivePct: 80,
          neutralPct: 15,
          negativePct: 5,
          badgeText: '80% Positive',
          badgeType: 'positive',
        },
        {
          name: 'Enterprise Decision Makers',
          size: 'Moderate',
          icon: 'family_restroom',
          positivePct: 20,
          neutralPct: 40,
          negativePct: 40,
          badgeText: '40% Negative',
          badgeType: 'negative',
        },
      ],
    },
  };
}
