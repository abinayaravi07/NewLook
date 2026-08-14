import React, { useEffect, useState } from 'react';
import { ViewMode, Persona, Simulation } from './types';
import { DEFAULT_PERSONAS, MOCK_SIMULATIONS } from './data/mockData';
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
  const [authToken, setAuthToken] = useState<string | null>(() => typeof window !== 'undefined' ? localStorage.getItem('token') : null);
  const [currentUser, setCurrentUser] = useState<any>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem('user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [simulations, setSimulations] = useState<Simulation[]>([]);
  const [currentSimulation, setCurrentSimulation] = useState<Simulation | null>(null);
  const [personas, setPersonas] = useState<Persona[]>(DEFAULT_PERSONAS);
  const [isLoadingSimulation, setIsLoadingSimulation] = useState<boolean>(false);

  // New simulation wizard state
  const [idea, setIdea] = useState<string>('I want to launch an AI-powered study assistant for college students.');
  const [audience, setAudience] = useState<string>('College students, young professionals');
  const [industry, setIndustry] = useState<string>('EdTech');
  const [goal, setGoal] = useState<string>('Achieve $1M ARR in 12 months');

  const handleTogglePersona = (id: string) => {
    setPersonas((prev) =>
      prev.map((p) => (p.id === id ? { ...p, selected: !p.selected } : p))
    );
  };

  const handleAddCustomPersona = (newPersona: Persona) => {
    setPersonas((prev) => [...prev, newPersona]);
  };

  const loadUserSimulations = async (token: string) => {
    try {
      const res = await fetch('/api/simulations', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        setSimulations([]);
        setCurrentSimulation(null);
        return;
      }

      const data = await res.json();
      const saved = Array.isArray(data?.simulations) ? data.simulations : [];
      setSimulations(saved);
      setCurrentSimulation(saved[0] || null);
    } catch {
      setSimulations([]);
      setCurrentSimulation(null);
    }
  };

  useEffect(() => {
    if (!authToken) {
      setSimulations([]);
      setCurrentSimulation(null);
      return;
    }

    loadUserSimulations(authToken);
  }, [authToken, currentUser?.id, currentUser?.email]);

  useEffect(() => {
    if (!authToken || !currentUser) return;

    const persist = async () => {
      try {
        await fetch('/api/simulations', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`,
          },
          body: JSON.stringify({ simulations }),
        });
      } catch {
        // Ignore storage failures.
      }
    };

    persist();
  }, [simulations, authToken, currentUser]);

  const handleStartAnalysis = async () => {
    setView('live-simulation');
    setIsLoadingSimulation(true);

    const selectedPersonas = personas.filter((p) => p.selected).map((p) => p.name);

    try {
      const headers: any = { 'Content-Type': 'application/json' };
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          idea,
          audience,
          industry,
          goal,
          selectedPersonas,
        }),
      });

      const data = await res.json();

      if (data.success && data.simulationData) {
        const simData = data.simulationData;

        const newSim: Simulation = {
          id: `SIM-${Math.floor(1000 + Math.random() * 9000)}-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
          title: idea.length > 30 ? `${idea.slice(0, 30)}...` : idea,
          date: 'Just now',
          status: 'Completed',
          idea,
          audience,
          industry: industry || 'SaaS',
          goal,
          activeAgentsCount: selectedPersonas.length || 4,
          activeAgentLabels: selectedPersonas.map((_, i) => `${i + 1}`),
          riskScore: simData.riskScore || 78,
          riskSeverity: simData.riskScore >= 80 ? 'high' : simData.riskScore >= 60 ? 'medium' : 'low',
          messages: simData.messages || [],
          sentiment: simData.sentiment,
          report: {
            overallRiskScore: simData.riskScore || 78,
            riskStatus: simData.riskStatus || 'HIGH RISK',
            statusPill: simData.statusPill || 'PROCEED WITH CAUTION',
            statusPillColor: 'yellow',
            breakdown: simData.breakdown || {
              competitionPct: 82,
              financialPct: 65,
              customerPct: 45,
              technicalPct: 35,
              compliancePct: 30,
            },
            topRisks: simData.topRisks || [],
            recommendation: simData.recommendation || '"Run a limited pilot before full launch."',
            confidenceLevelPct: simData.confidenceLevelPct || 92,
            rationale: simData.rationale || 'Analytic telemetry validates controlled pilot deployment.',
          },
        };

        setCurrentSimulation(newSim);
        setSimulations((prev) => [newSim, ...prev]);
      }
    } catch (err) {
      console.error('Failed to run simulation:', err);
    } finally {
      setIsLoadingSimulation(false);
    }
  };

  // Called after successful login/register
  const handleAuth = (token: string, user: any) => {
    setAuthToken(token);
    setCurrentUser(user);
    try { localStorage.setItem('token', token); } catch {}
    try { localStorage.setItem('user', JSON.stringify(user)); } catch {}
    setSimulations([]);
    setCurrentSimulation(null);
    setIdea('');
    setAudience('');
    setIndustry('');
    setGoal('');
    setView('step1-idea');
  };

  const handleLogout = () => {
    setAuthToken(null);
    setCurrentUser(null);
    setSimulations([]);
    setCurrentSimulation(null);
    try { localStorage.removeItem('token'); } catch {}
    try { localStorage.removeItem('user'); } catch {}
    setView('landing');
  };

  const requireAuthNavigate = (target: ViewMode) => {
    if (!authToken) {
      setView('login');
      return;
    }
    setView(target);
  };

  const isLanding = currentView === 'landing';

  return (
    <div className="min-[#0f131f] min-h-screen text-[#dfe2f3] flex flex-col font-sans selection:bg-[#3B82F6]/30 selection:text-[#adc6ff]">
      {/* Top Header App Bar */}
      <TopAppBar
        currentView={currentView}
        setView={setView}
        currentUser={currentUser}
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
        {/* Navigation Sidebar Drawer for app views */}
        {!isLanding && (
          <NavigationDrawer currentView={currentView} setView={setView} currentUser={currentUser} />
        )}

        {/* View Router Render */}
        <main className="flex-1 w-full flex flex-col">
            {currentView === 'landing' && (
              <LandingView
                setView={setView}
                onStartSimulation={() => requireAuthNavigate('step1-idea')}
                onExploreDemo={() => {
                  setCurrentUser({
                    id: 'demo',
                    name: 'Demo Team',
                    email: 'demo@newlook.ai',
                    avatarUrl: '',
                  });
                  setAuthToken(null);
                  setSimulations(MOCK_SIMULATIONS);
                  setCurrentSimulation(MOCK_SIMULATIONS[0]);
                  setView('dashboard');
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
              currentUser={currentUser}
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
            />
          )}

          {currentView === 'sentiment' && (
            <SentimentView
              currentSimulation={currentSimulation}
              setView={setView}
            />
          )}

          {currentView === 'report' && (
            <ReportView
              currentSimulation={currentSimulation}
              setView={setView}
            />
          )}

          {currentView === 'board-members' && (
            <BoardMembersView
              personas={personas}
              onAddPersona={handleAddCustomPersona}
            />
          )}

          {currentView === 'memory-bank' && <MemoryBankView />}

          {currentView === 'history' && (
            <HistoryView
              simulations={simulations}
              setView={setView}
              onSelectSimulation={(s) => setCurrentSimulation(s)}
            />
          )}

          {currentView === 'settings' && <SettingsView currentUser={currentUser} onLogout={handleLogout} />}
        </main>
      </div>
    </div>
  );
}

export default App;
