const DEFAULT_PERSONAS = [
  {
    id: "cfo",
    name: "Chief Financial Officer",
    role: "CFO Agent",
    focus: "Focus: Cost, pricing, profitability",
    description: "Evaluates ROI models, budget impacts, and financial risk of the proposed strategy.",
    icon: "account_balance",
    focusColor: "secondary",
    selected: true,
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: "competitor",
    name: "Competitor CEO",
    role: "Competitor CEO Agent",
    focus: "Focus: Competition, market threats",
    description: "Actively seeks weaknesses in positioning and anticipates competitive counter-moves.",
    icon: "query_stats",
    focusColor: "error",
    selected: true,
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: "customer",
    name: "Target Customer",
    role: "Target Customer Agent",
    focus: "Focus: Needs, objections",
    description: "Represents end-user friction points, value perception, and adoption barriers.",
    icon: "sentiment_satisfied",
    focusColor: "primary",
    selected: true,
    avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: "cto",
    name: "Chief Technology Officer",
    role: "CTO Agent",
    focus: "Focus: Feasibility, scalability",
    description: "Assesses technical debt, architecture viability, and integration complexity.",
    icon: "memory",
    focusColor: "outline",
    selected: true,
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: "marketing",
    name: "Head of Marketing",
    role: "Marketing Lead Agent",
    focus: "Focus: Growth, positioning",
    description: "Critiques brand alignment, messaging clarity, and go-to-market mechanics.",
    icon: "campaign",
    focusColor: "tertiary",
    selected: true,
    avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"
  },
  {
    id: "compliance",
    name: "Compliance Auditor",
    role: "Compliance Agent",
    focus: "Focus: Privacy, regulatory",
    description: "Flags potential legal exposures, data privacy issues, and regulatory non-compliance.",
    icon: "policy",
    focusColor: "error",
    selected: false,
    avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80"
  }
];
const MOCK_SIMULATIONS = [
  {
    id: "SIM-9482-B",
    title: "AI Study Assistant",
    date: "Oct 24, 2023",
    status: "Completed",
    idea: "I want to launch an AI-powered study assistant for college students.",
    audience: "College students, young professionals",
    industry: "EdTech",
    goal: "Achieve $1M ARR in 12 months",
    activeAgentsCount: 5,
    activeAgentLabels: ["1", "2", "3", "4", "5"],
    riskScore: 78,
    riskSeverity: "high",
    messages: [
      {
        id: "m1",
        agentId: "cfo",
        agentName: "CFO Agent",
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        riskBadge: "HIGH RISK",
        timeAgo: "2m ago",
        message: '"The proposed pricing may not cover infrastructure and customer acquisition costs. Initial projections suggest a negative margin in the first 18 months unless volume exceeds expectations by 40%."'
      },
      {
        id: "m2",
        agentId: "competitor",
        agentName: "Competitor CEO Agent",
        avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        timeAgo: "1m ago",
        message: '"Existing competitors could replicate this feature set quickly. There is no defensible moat here beyond first-mover advantage, which in this sector typically lasts less than 6 months."'
      },
      {
        id: "m3",
        agentId: "customer",
        agentName: "Target Customer Agent",
        avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
        timeAgo: "Now",
        message: '"I would only pay if the product provides measurable improvement. The interface looks nice, but I need concrete ROI data before committing to an enterprise tier."',
        isUserAgent: true
      }
    ],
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
          percentage: 85,
          icon: "lock"
        }
      ],
      segments: [
        {
          name: "Budget Student",
          size: "Large",
          icon: "school",
          positivePct: 20,
          neutralPct: 65,
          negativePct: 15,
          badgeText: "65% Neutral",
          badgeType: "neutral"
        },
        {
          name: "Premium Student",
          size: "Medium",
          icon: "workspace_premium",
          positivePct: 80,
          neutralPct: 15,
          negativePct: 5,
          badgeText: "80% Positive",
          badgeType: "positive"
        },
        {
          name: "Parent",
          size: "Moderate",
          icon: "family_restroom",
          positivePct: 20,
          neutralPct: 40,
          negativePct: 40,
          badgeText: "40% Negative",
          badgeType: "negative"
        }
      ]
    },
    report: {
      overallRiskScore: 78,
      riskStatus: "HIGH RISK",
      statusPill: "PROCEED WITH CAUTION",
      statusPillColor: "yellow",
      breakdown: {
        competitionPct: 85,
        financialPct: 60,
        customerPct: 40,
        technicalPct: 30,
        compliancePct: 25
      },
      topRisks: [
        {
          id: "r1",
          title: "Intense Competition",
          description: "Market saturation indicates high probability of feature commoditization within 6 months.",
          severity: "high",
          icon: "warning"
        },
        {
          id: "r2",
          title: "Pricing Sensitivity",
          description: "Target demographic shows 40% drop-off at proposed price point during simulated checkout.",
          severity: "medium",
          icon: "trending_down"
        }
      ],
      recommendation: '"Run a limited pilot with 50-100 users before full deployment."',
      confidenceLevelPct: 92,
      rationale: "Historical analog models in EdTech show that early user cohorts provide crucial telemetry on usage frequency and viral loop efficiency before scaling paid acquisition channels."
    }
  },
  {
    id: "SIM-8821-C",
    title: "Market Entry: APAC",
    date: "Oct 23, 2023",
    status: "In Progress",
    idea: "Expand cross-border B2B payment platform into South East Asian markets.",
    audience: "Mid-market SMB exporters and local e-commerce sellers",
    industry: "FinTech",
    goal: "Capture 5% regional market share within 18 months",
    activeAgentsCount: 3,
    activeAgentLabels: ["A", "B", "C"],
    riskScore: 92,
    riskSeverity: "high",
    messages: [
      {
        id: "m10",
        agentId: "compliance",
        agentName: "Compliance Agent",
        avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
        riskBadge: "CRITICAL",
        timeAgo: "5m ago",
        message: '"Cross-border currency licensing regulations across Singapore, Indonesia, and Vietnam differ significantly. Local partnership or dual banking licensing is mandatory."'
      },
      {
        id: "m11",
        agentId: "competitor",
        agentName: "Competitor CEO Agent",
        avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        timeAgo: "2m ago",
        message: '"Established local payment gateways have deep merchant lock-in and zero-margin transfer incentives."'
      }
    ],
    sentiment: {
      avgPositivePct: 45,
      promotersPct: 45,
      passivesPct: 20,
      detractorsPct: 35,
      concerns: [
        {
          title: "Regulatory compliance",
          tag: "CRITICAL RISK",
          tagType: "critical-risk",
          percentage: 92,
          icon: "gavel"
        },
        {
          title: "Local partner trust",
          tag: "HIGH FREQUENCY",
          tagType: "high-frequency",
          percentage: 68,
          icon: "handshake"
        }
      ],
      segments: [
        {
          name: "Local Merchants",
          size: "Large",
          icon: "store",
          positivePct: 50,
          neutralPct: 30,
          negativePct: 20,
          badgeText: "50% Positive",
          badgeType: "positive"
        },
        {
          name: "Enterprise Exporters",
          size: "Medium",
          icon: "domain",
          positivePct: 30,
          neutralPct: 20,
          negativePct: 50,
          badgeText: "50% Negative",
          badgeType: "negative"
        }
      ]
    },
    report: {
      overallRiskScore: 92,
      riskStatus: "HIGH RISK",
      statusPill: "HALT & RE-EVALUATE",
      statusPillColor: "red",
      breakdown: {
        competitionPct: 90,
        financialPct: 80,
        customerPct: 55,
        technicalPct: 40,
        compliancePct: 95
      },
      topRisks: [
        {
          id: "r10",
          title: "Regulatory Licensing Deadlock",
          description: "Obtaining direct payment institute licenses requires 12-18 months lead time and $2M capital buffer per country.",
          severity: "high",
          icon: "gavel"
        }
      ],
      recommendation: '"Acquire or partner with an existing licensed regional payment aggregator rather than applying for independent licenses."',
      confidenceLevelPct: 95,
      rationale: "Speed-to-market and regulatory compliance overhead dictate that JV models yield 3x faster breakeven in ASEAN markets."
    }
  }
];
const MOCK_MEMORY_BANK = [
  {
    id: "mem-1",
    topic: "EdTech Pricing Elasticity",
    date: "Sep 2023",
    summary: "Student personas reject monthly subscriptions above $12/mo unless paired with official university accreditation or guaranteed grade boosts.",
    relevance: "High"
  },
  {
    id: "mem-2",
    topic: "B2B SaaS Moat Evaluation",
    date: "Aug 2023",
    summary: "AI wrapper products without proprietary training data or deep workflow integration suffer 70% churn after 90 days.",
    relevance: "Critical"
  },
  {
    id: "mem-3",
    topic: "Compliance & GDPR Standards",
    date: "Jul 2023",
    summary: "User content processed through third-party LLMs requires opt-in consent toggles and zero-data-retention agreements.",
    relevance: "Medium"
  }
];
export {
  DEFAULT_PERSONAS,
  MOCK_MEMORY_BANK,
  MOCK_SIMULATIONS
};
