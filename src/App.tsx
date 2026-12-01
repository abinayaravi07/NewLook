import React, { useEffect, useState } from 'react';
import {
  AgentDebateMessage,
  MemoryItem,
  Persona,
  Simulation,
  UserProfile,
  ViewMode,
} from './types';
import { DEFAULT_PERSONAS, MOCK_MEMORY_BANK, MOCK_SIMULATIONS } from './data/mockData';
import { TopAppBar } from './components/TopAppBar';
import { NavigationDrawer } from './components/NavigationDrawer';
import { LandingView } from './views/LandingView';
import { DashboardView } from './views/DashboardView';
import { Step1IdeaView } from './views/Step1IdeaView';
import { Step2BoardView } from './views/Step2BoardView';
import { LiveSimulationView } from './views/LiveSimulationView';
import { SentimentView } from './views/SentimentView';
import { ReportView } from './views/ReportView';
import { BoardMembersView } from './views/BoardMembersView';
import { MemoryBankView } from './views/MemoryBankView';
import { HistoryView } from './views/HistoryView';
import { SettingsView } from './views/SettingsView';
import { LoginView } from './views/LoginView';
import { RegisterView } from './views/RegisterView';

export function App() {
  const [currentView, setView] = useState<ViewMode>('landing');
  const [authToken, setAuthToken] = useState<string | null>(() =>
    typeof window !== 'undefined' ? localStorage.getItem('token') : null
  );
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem('user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [customGeminiKey, setCustomGeminiKey] = useState<string>(() =>
    typeof window !== 'undefined' ? localStorage.getItem('newlook_gemini_key') || '' : ''
  );

  const [simulations, setSimulations] = useState<Simulation[]>([]);
  const [currentSimulation, setCurrentSimulation] = useState<Simulation | null>(null);
  const [personas, setPersonas] = useState<Persona[]>(DEFAULT_PERSONAS);
  const [memories, setMemories] = useState<MemoryItem[]>([]);

  // Streaming / simulation state
  const [isLoadingSimulation, setIsLoadingSimulation] = useState<boolean>(false);
  const [streamMessages, setStreamMessages] = useState<AgentDebateMessage[]>([]);
  const [streamProgress, setStreamProgress] = useState<number>(0);
  const [streamLabel, setStreamLabel] = useState<string>('');
  const [simulationError, setSimulationError] = useState<string>('');
  const [isSendingFollowUp, setIsSendingFollowUp] = useState<boolean>(false);

  // New simulation wizard state
  const [idea, setIdea] = useState<string>('I want to launch an AI-powered study assistant for college students.');
  const [audience, setAudience] = useState<string>('College students, young professionals');
  const [industry, setIndustry] = useState<string>('EdTech');
  const [goal, setGoal] = useState<string>('Achieve $1M ARR in 12 months');

  const isDemo = currentUser?.id === 'demo';

  const handleSaveCustomKey = (key: string) => {
    setCustomGeminiKey(key);
    try {
      if (key.trim()) localStorage.setItem('newlook_gemini_key', key.trim());
      else localStorage.removeItem('newlook_gemini_key');
    } catch {}
  };

  const resetToDefaultSession = () => {
    setAuthToken(null);
    setCurrentUser(null);
    setSimulations([]);
    setCurrentSimulation(null);
    setPersonas(DEFAULT_PERSONAS);
    setMemories([]);
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } catch {}
  };

  const loadAuthenticatedWorkspace = async (token: string) => {
    try {
      const meRes = await fetch('/api/me', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!meRes.ok) {
        resetToDefaultSession();
        return;
      }

      const meData = await meRes.json();
      if (meData?.user) {
        setCurrentUser(meData.user);
        try {
          localStorage.setItem('user', JSON.stringify(meData.user));
        } catch {}
      }

      const [simRes, personaRes, memoryRes] = await Promise.all([
        fetch('/api/simulations', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/personas', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/memory', { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (simRes.ok) {
        const simData = await simRes.json();
        const saved = Array.isArray(simData?.simulations) ? simData.simulations : [];
        setSimulations(saved);
        setCurrentSimulation((prev) => prev || saved[0] || null);
      }

      if (personaRes.ok) {
        const personaData = await personaRes.json();
        const customList: Persona[] = Array.isArray(personaData?.personas) ? personaData.personas : [];
        setPersonas([...DEFAULT_PERSONAS, ...customList]);
      }

      if (memoryRes.ok) {
        const memData = await memoryRes.json();
        setMemories(Array.isArray(memData?.memories) ? memData.memories : []);
      }
    } catch {
      // Keep graceful state if offline
    }
  };

  useEffect(() => {
    if (!authToken) {
      if (!isDemo) {
        setSimulations([]);
        setCurrentSimulation(null);
        setPersonas(DEFAULT_PERSONAS);
        setMemories([]);
      }
      return;
    }

    loadAuthenticatedWorkspace(authToken);
  }, [authToken]);

  const handleTogglePersona = (id: string) => {
    setPersonas((prev) =>
      prev.map((p) => (p.id === id ? { ...p, selected: !p.selected } : p))
    );
  };

  const handleAddCustomPersona = async (newPersona: Persona) => {
    const personaWithFlag: Persona = { ...newPersona, isCustom: true };
    setPersonas((prev) => [...prev, personaWithFlag]);

    if (authToken) {
      try {
        await fetch('/api/personas', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ persona: personaWithFlag }),
        });
      } catch {}
    }
  };

  const handleDeletePersona = async (id: string) => {
    setPersonas((prev) => prev.filter((p) => p.id !== id));
    if (authToken) {
      try {
        await fetch(`/api/personas?id=${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${authToken}` },
        });
      } catch {}
    }
  };

  const handleAddMemory = async (item: Omit<MemoryItem, 'id' | 'date' | 'createdAt'>) => {
    const record: MemoryItem = {
      ...item,
      id: `mem-${Date.now()}`,
      date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      createdAt: Date.now(),
    };
    setMemories((prev) => [record, ...prev]);

    if (authToken) {
      try {
        const res = await fetch('/api/memory', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ memory: record }),
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data?.memories)) setMemories(data.memories);
        }
      } catch {}
    }
  };

  const handleDeleteMemory = async (id: string) => {
    setMemories((prev) => prev.filter((m) => m.id !== id));
    if (authToken) {
      try {
        await fetch(`/api/memory?id=${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${authToken}` },
        });
      } catch {}
    }
  };

  const persistSimulation = async (sim: Simulation) => {
    if (!authToken) return;
    try {
      await fetch('/api/simulations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ simulation: sim }),
      });
    } catch {}
  };

  const handleDeleteSimulation = async (simId: string) => {
    setSimulations((prev) => {
      const next = prev.filter((s) => s.id !== simId);
      if (currentSimulation?.id === simId) {
        setCurrentSimulation(next[0] || null);
      }
      return next;
    });

    if (authToken) {
      try {
        await fetch(`/api/simulations?id=${encodeURIComponent(simId)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${authToken}` },
        });
      } catch {}
    }
  };

  const buildSimulationObject = (simData: any, selectedPersonaObjs: Persona[]): Simulation => {
    const riskScore = simData.riskScore || 68;
    return {
      id: `SIM-${Math.floor(1000 + Math.random() * 9000)}-${String.fromCharCode(
        65 + Math.floor(Math.random() * 26)
      )}`,
      title: idea.trim().length > 36 ? `${idea.trim().slice(0, 36)}...` : idea.trim(),
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      status: 'Completed',
      idea: idea.trim(),
      audience: audience.trim() || 'Target buyers',
      industry: industry || 'SaaS',
      goal: goal.trim() || 'Sustainable growth',
      activeAgentsCount: selectedPersonaObjs.length || 4,
      activeAgentLabels: selectedPersonaObjs.map((p, i) =>
        p.name
          .split(/\s+/)
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase() || `${i + 1}`
      ),
      riskScore,
      riskSeverity: riskScore >= 75 ? 'high' : riskScore >= 45 ? 'medium' : 'low',
      engine: simData.engine,
      model: simData.model,
      messages: simData.messages || [],
      sentiment: simData.sentiment,
      report: {
        overallRiskScore: riskScore,
        riskStatus: simData.riskStatus || (riskScore >= 75 ? 'HIGH RISK' : riskScore >= 45 ? 'MEDIUM RISK' : 'LOW RISK'),
        statusPill: simData.statusPill || 'PROCEED WITH CAUTION',
        statusPillColor: simData.statusPillColor || 'yellow',
        breakdown: simData.breakdown || {
          competitionPct: 70,
          financialPct: 60,
          customerPct: 45,
          technicalPct: 35,
          compliancePct: 30,
        },
        topRisks: simData.topRisks || [],
        recommendation: simData.recommendation || '"Run a limited pilot before full launch."',
        confidenceLevelPct: simData.confidenceLevelPct || 88,
        rationale: simData.rationale || 'Analytic telemetry validates controlled pilot deployment.',
      },
    };
  };

  const handleStartAnalysis = async () => {
    if (!idea.trim()) {
      setView('step1-idea');
      return;
    }

    const selectedPersonaObjs = personas.filter((p) => p.selected);
    const activeBoard = selectedPersonaObjs.length ? selectedPersonaObjs : personas.slice(0, 4);

    setView('live-simulation');
    setIsLoadingSimulation(true);
    setSimulationError('');
    setStreamMessages([]);
    setStreamProgress(10);
    setStreamLabel('Phase 1: Convening Virtual Board...');
    setCurrentSimulation(null);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

      const res = await fetch('/api/simulate-stream', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          idea,
          audience,
          industry,
          goal,
          selectedPersonas: activeBoard.map((p) => p.name),
          personaDetails: activeBoard,
          apiKeyOverride: customGeminiKey || undefined,
          model: currentUser?.preferredModel || undefined,
          demo: !authToken,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        let errMessage = `Simulation failed (${res.status})`;
        try {
          const parsed = JSON.parse(errText);
          if (parsed?.error) errMessage = parsed.error;
        } catch {}
        throw new Error(errMessage);
      }

      if (!res.body) {
        throw new Error('Streaming response body unavailable');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let completedSimData: any = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const chunks = buffer.split('\n\n');
        buffer = chunks.pop() || '';

        for (const chunk of chunks) {
          const lines = chunk
            .split('\n')
            .filter((line) => line.startsWith('data:'))
            .map((line) => line.slice(5).trim());

          for (const jsonLine of lines) {
            if (!jsonLine) continue;
            const event = JSON.parse(jsonLine);

            if (typeof event.progress === 'number') setStreamProgress(event.progress);
            if (event.label) setStreamLabel(event.label);

            if (event.type === 'message' && event.message) {
              setStreamMessages((prev) => [...prev, event.message]);
            } else if (event.type === 'complete' && event.simulationData) {
              completedSimData = event.simulationData;
            } else if (event.type === 'error') {
              throw new Error(event.error || 'Simulation failed');
            }
          }
        }
      }

      if (completedSimData) {
        const newSim = buildSimulationObject(completedSimData, activeBoard);
        setCurrentSimulation(newSim);
        setSimulations((prev) => [newSim, ...prev]);

        if (authToken) {
          await persistSimulation(newSim);
          const topRisk = newSim.report.topRisks[0]?.title || 'Strategic Risk';
          await handleAddMemory({
            topic: `${newSim.industry}: ${topRisk}`,
            summary: String(newSim.report.recommendation).replace(/^"|"$/g, ''),
            relevance: newSim.riskScore >= 80 ? 'Critical' : newSim.riskScore >= 60 ? 'High' : 'Medium',
            industry: newSim.industry,
            simulationId: newSim.id,
          });
        }
      }
    } catch (err: any) {
      setSimulationError(err?.message || 'Failed to run simulation');
    } finally {
      setIsLoadingSimulation(false);
    }
  };

  const handleSendFollowUp = async (question: string, targetAgentName?: string) => {
    if (!currentSimulation || !question.trim() || isSendingFollowUp) return;

    const userMsg: AgentDebateMessage = {
      id: `m-${Date.now()}-founder`,
      agentId: 'founder',
      agentName: currentUser?.name || 'Founder',
      avatarUrl:
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      timeAgo: 'Just now',
      message: question.trim(),
      isUserAgent: true,
    };

    const withQuestion: Simulation = {
      ...currentSimulation,
      messages: [...currentSimulation.messages, userMsg],
    };
    setCurrentSimulation(withQuestion);
    setSimulations((prev) => prev.map((s) => (s.id === withQuestion.id ? withQuestion : s)));
    setIsSendingFollowUp(true);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

      const res = await fetch('/api/followup', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          simulation: {
            idea: withQuestion.idea,
            audience: withQuestion.audience,
            industry: withQuestion.industry,
            goal: withQuestion.goal,
            messages: withQuestion.messages,
          },
          question: question.trim(),
          targetAgentName,
          apiKeyOverride: customGeminiKey || undefined,
          model: currentUser?.preferredModel || undefined,
          demo: !authToken,
        }),
      });

      const data = await res.json();
      if (res.ok && data?.message) {
        const updated: Simulation = {
          ...withQuestion,
          messages: [...withQuestion.messages, data.message],
        };
        setCurrentSimulation(updated);
        setSimulations((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        if (authToken) {
          await persistSimulation(updated);
        }
      }
    } catch (err) {
      console.error('Follow-up failed:', err);
    } finally {
      setIsSendingFollowUp(false);
    }
  };

  const handleAuth = (token: string, user: UserProfile) => {
    setAuthToken(token);
    setCurrentUser(user);
    try {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
    } catch {}
    setSimulations([]);
    setCurrentSimulation(null);
    setIdea('');
    setAudience('');
    setIndustry('');
    setGoal('');
    setView('step1-idea');
  };

  const handleLogout = () => {
    resetToDefaultSession();
    setView('landing');
  };

  const requireAuthNavigate = (target: ViewMode) => {
    if (!authToken && !isDemo) {
      setView('login');
      return;
    }
    setView(target);
  };

  const handleExploreDemo = () => {
    setAuthToken(null);
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } catch {}
    setCurrentUser({
      id: 'demo',
      name: 'Demo Team',
      email: 'demo@newlook.ai',
      avatarUrl: '',
    });
    setSimulations(MOCK_SIMULATIONS);
    setCurrentSimulation(MOCK_SIMULATIONS[0]);
    setPersonas(DEFAULT_PERSONAS);
    setMemories(MOCK_MEMORY_BANK as MemoryItem[]);
    setView('dashboard');
  };

  const isLanding = currentView === 'landing';

  return (
    <div className="min-h-screen bg-[#0f131f] text-[#dfe2f3] flex flex-col font-sans selection:bg-[#3B82F6]/30 selection:text-white">
      <TopAppBar
        currentView={currentView}
        setView={setView}
        currentUser={currentUser}
        isDemo={isDemo}
        onLogout={handleLogout}
        onNewSimulation={() => {
          setIdea('');
          setAudience('');
          setIndustry('');
          setGoal('');
          requireAuthNavigate('step1-idea');
        }}
      />

      <div className="flex flex-1 w-full relative">
        {!isLanding && (
          <NavigationDrawer
            currentView={currentView}
            setView={setView}
            currentUser={currentUser}
            isDemo={isDemo}
          />
        )}

        <main className="flex-1 w-full flex flex-col">
          {currentView === 'landing' && (
            <LandingView
              setView={setView}
              onStartSimulation={() => requireAuthNavigate('step1-idea')}
              onExploreDemo={handleExploreDemo}
              onViewSampleReport={() => {
                setCurrentSimulation(MOCK_SIMULATIONS[0]);
                setView('report');
              }}
            />
          )}

          {currentView === 'login' && <LoginView setView={setView} onAuth={handleAuth} />}
          {currentView === 'register' && <RegisterView setView={setView} onAuth={handleAuth} />}

          {currentView === 'dashboard' && (
            <DashboardView
              simulations={simulations}
              setView={setView}
              onSelectSimulation={(s) => setCurrentSimulation(s)}
              onDeleteSimulation={handleDeleteSimulation}
              currentUser={currentUser}
              isDemo={isDemo}
            />
          )}

          {currentView === 'step1-idea' && (
            <Step1IdeaView
              idea={idea}
              setIdea={setIdea}
              audience={audience}
              setAudience={setAudience}
              industry={industry}
              setIndustry={setIndustry}
              goal={goal}
              setGoal={setGoal}
              setView={setView}
            />
          )}

          {currentView === 'step2-board' && (
            <Step2BoardView
              personas={personas}
              onTogglePersona={handleTogglePersona}
              onAddCustomPersona={handleAddCustomPersona}
              onStartAnalysis={handleStartAnalysis}
              setView={setView}
            />
          )}

          {currentView === 'live-simulation' && (
            <LiveSimulationView
              currentSimulation={currentSimulation}
              setView={setView}
              isLoading={isLoadingSimulation}
              streamMessages={streamMessages}
              streamProgress={streamProgress}
              streamLabel={streamLabel}
              error={simulationError}
              personas={personas}
              onSendFollowUp={handleSendFollowUp}
              isSendingFollowUp={isSendingFollowUp}
              onRetry={handleStartAnalysis}
            />
          )}

          {currentView === 'sentiment' && (
            <SentimentView currentSimulation={currentSimulation} setView={setView} />
          )}

          {currentView === 'report' && (
            <ReportView
              currentSimulation={currentSimulation}
              setView={setView}
              onRerunSimulation={(sim) => {
                setIdea(sim.idea);
                setAudience(sim.audience);
                setIndustry(sim.industry);
                setGoal(sim.goal);
                setView('step2-board');
              }}
            />
          )}

          {currentView === 'board-members' && (
            <BoardMembersView
              personas={personas}
              onAddPersona={handleAddCustomPersona}
              onDeletePersona={handleDeletePersona}
              onTogglePersona={handleTogglePersona}
            />
          )}

          {currentView === 'memory-bank' && (
            <MemoryBankView
              memories={memories}
              onAddMemory={handleAddMemory}
              onDeleteMemory={handleDeleteMemory}
            />
          )}

          {currentView === 'history' && (
            <HistoryView
              simulations={simulations}
              setView={setView}
              onSelectSimulation={(s) => setCurrentSimulation(s)}
              onDeleteSimulation={handleDeleteSimulation}
            />
          )}

          {currentView === 'settings' && (
            <SettingsView
              currentUser={currentUser}
              isDemo={isDemo}
              authToken={authToken}
              onLogout={handleLogout}
              onUpdateUser={(updated) => {
                setCurrentUser(updated);
                try {
                  localStorage.setItem('user', JSON.stringify(updated));
                } catch {}
              }}
              customGeminiKey={customGeminiKey}
              setCustomGeminiKey={handleSaveCustomKey}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
