import React from 'react';
import { Simulation, ViewMode } from '../types';

interface DashboardViewProps {
  simulations: Simulation[];
  setView: (view: ViewMode) => void;
  onSelectSimulation: (sim: Simulation) => void;
  onDeleteSimulation?: (simId: string) => void;
  isDemo?: boolean;
  currentUser?: {
    name?: string;
    email?: string;
  } | null;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  simulations,
  setView,
  onSelectSimulation,
  onDeleteSimulation,
  isDemo = false,
  currentUser,
}) => {
  const displayName = currentUser?.name || currentUser?.email || 'New user';
  const totalSimulations = simulations.length;
  const highRiskCount = simulations.filter((sim) => sim.riskScore >= 75).length;
  const mediumRiskCount = simulations.filter((sim) => sim.riskScore >= 45 && sim.riskScore < 75).length;
  const lowRiskCount = simulations.filter((sim) => sim.riskScore < 45).length;
  const averageRiskScore = totalSimulations
    ? Math.round(simulations.reduce((sum, sim) => sum + sim.riskScore, 0) / totalSimulations)
    : 0;

  if (totalSimulations === 0) {
    return (
      <div className="flex-1 lg:ml-[280px] pt-20 md:pt-24 px-4 sm:px-6 md:px-8 pb-24 md:pb-8 max-w-[960px] mx-auto w-full">
        <div className="glass-card rounded-2xl p-8 sm:p-10 border border-[#424754]/40 bg-[#0a0e1a] shadow-[0_16px_50px_rgba(0,0,0,0.35)]">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#262a37] border border-[#424754]/40 mb-5">
            <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
            <span className="font-mono text-xs text-[#c2c6d6] uppercase tracking-wider">Your account is ready</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#dfe2f3] mb-3">Create your first simulation.</h1>
          <p className="text-sm sm:text-base text-[#c2c6d6] max-w-2xl leading-relaxed mb-6">
            Welcome, {displayName}. This workspace starts empty for new accounts. Add your idea, then let the CFO, customer, CTO, and other board agents challenge it live before you launch.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setView('step1-idea')}
              className="bg-[#3B82F6] hover:bg-[#2563eb] text-white font-semibold text-sm px-6 py-3 rounded-lg flex items-center gap-2 transition-all active:scale-95 shadow-[0_0_15px_rgba(59,130,246,0.5)] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">add</span>
              <span>Start a Simulation</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 lg:ml-[280px] pt-20 md:pt-24 px-4 sm:px-6 md:px-8 pb-24 md:pb-8 max-w-[1440px] mx-auto w-full">
      {isDemo && (
        <div className="mb-6 p-4 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-[#fde68a]">
            You are exploring the interactive <strong>Demo Workspace</strong>. Changes stay in session memory—create a free account to persist simulations and Memory Bank learnings.
          </div>
          <button
            onClick={() => setView('register')}
            className="px-4 py-1.5 rounded-lg bg-[#3B82F6] hover:bg-[#2563eb] text-white text-xs font-semibold shrink-0 cursor-pointer"
          >
            Create Account
          </button>
        </div>
      )}

      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#dfe2f3]">Welcome back, {displayName}.</h1>
          <p className="text-sm sm:text-base text-[#c2c6d6] mt-1">
            Here is the latest intelligence from your active simulations.
          </p>
        </div>

        <button
          onClick={() => setView('step1-idea')}
          className="bg-[#3B82F6] hover:bg-[#2563eb] text-white font-semibold text-sm px-6 py-3 rounded-lg flex items-center gap-2 transition-all active:scale-95 shadow-[0_0_15px_rgba(59,130,246,0.5)] cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          <span>New Simulation</span>
        </button>
      </header>

      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
        <div className="glass-card rounded-xl p-4 flex flex-col justify-between soft-shadow inner-glow col-span-2 lg:col-span-1">
          <div className="text-[#c2c6d6] font-mono text-xs mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#adc6ff] text-[18px]">analytics</span>
            <span>Total Simulations</span>
          </div>
          <div className="text-4xl sm:text-5xl font-bold text-[#dfe2f3]">{totalSimulations}</div>
        </div>

        <div className="glass-card rounded-xl p-4 flex flex-col justify-between soft-shadow inner-glow border-t-2 border-t-[#ffb4ab]">
          <div className="text-[#c2c6d6] font-mono text-xs mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#ffb4ab] text-[18px]">warning</span>
            <span>High Risk</span>
          </div>
          <div className="text-4xl sm:text-5xl font-bold text-[#ffb4ab]">{highRiskCount}</div>
        </div>

        <div className="glass-card rounded-xl p-4 flex flex-col justify-between soft-shadow inner-glow border-t-2 border-t-[#F59E0B]">
          <div className="text-[#c2c6d6] font-mono text-xs mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#F59E0B] text-[18px]">error_outline</span>
            <span>Medium Risk</span>
          </div>
          <div className="text-4xl sm:text-5xl font-bold text-[#F59E0B]">{mediumRiskCount}</div>
        </div>

        <div className="glass-card rounded-xl p-4 flex flex-col justify-between soft-shadow inner-glow border-t-2 border-t-[#10B981]">
          <div className="text-[#c2c6d6] font-mono text-xs mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#10B981] text-[18px]">check_circle</span>
            <span>Low Risk</span>
          </div>
          <div className="text-4xl sm:text-5xl font-bold text-[#10B981]">{lowRiskCount}</div>
        </div>

        <div className="glass-card rounded-xl p-4 flex flex-col justify-between soft-shadow inner-glow col-span-2 lg:col-span-1">
          <div className="text-[#c2c6d6] font-mono text-xs mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#d0bcff] text-[18px]">speed</span>
            <span>Avg Risk Score</span>
          </div>
          <div className="flex items-end gap-1.5">
            <div className="text-4xl sm:text-5xl font-bold text-[#d0bcff]">{averageRiskScore}</div>
            <div className="font-mono text-xs text-[#8c909f] mb-2">/100</div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-[#dfe2f3] mb-6">Recent Simulations</h2>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {simulations.map((sim) => (
            <div
              key={sim.id}
              onClick={() => {
                onSelectSimulation(sim);
                setView('report');
              }}
              className="glass-card rounded-xl p-6 soft-shadow inner-glow flex flex-col gap-4 relative overflow-hidden hover:bg-[#313442]/30 transition-colors cursor-pointer group"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#4d8eff]/10 rounded-bl-full blur-2xl group-hover:bg-[#4d8eff]/20 transition-colors" />

              <div className="flex justify-between items-start z-10 gap-3">
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-[#dfe2f3] group-hover:text-[#adc6ff] transition-colors truncate">
                    {sim.title}
                  </h3>
                  <p className="font-mono text-xs text-[#c2c6d6] mt-1">
                    {sim.date} • {sim.industry}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="px-3 py-1 bg-[#262a37] rounded-full border border-[#424754] font-mono text-xs text-[#dfe2f3] flex items-center gap-1.5">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        sim.status === 'Completed' ? 'bg-[#10B981]' : 'bg-[#3B82F6] animate-pulse'
                      }`}
                    />
                    <span>{sim.status}</span>
                  </div>
                  {onDeleteSimulation && (
                    <button
                      type="button"
                      title="Delete simulation"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSimulation(sim.id);
                      }}
                      className="p-1.5 rounded-lg text-[#8c909f] hover:text-[#ffb4ab] hover:bg-[#93000a]/20 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 mt-2 z-10">
                <div className="flex flex-col">
                  <span className="font-mono text-xs text-[#8c909f] mb-1">Agents Active</span>
                  <div className="flex -space-x-2">
                    {sim.activeAgentLabels.map((lbl, idx) => (
                      <div
                        key={idx}
                        className="w-8 h-8 rounded-full bg-[#262a37] border-2 border-[#0f131f] flex items-center justify-center font-mono text-xs text-[#dfe2f3] shadow-sm"
                      >
                        {lbl}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="w-px h-10 bg-[#424754]/50 hidden sm:block" />

                <div className="flex flex-col">
                  <span className="font-mono text-xs text-[#8c909f] mb-1">Risk Assessment</span>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xl font-bold font-mono ${
                        sim.riskScore >= 75
                          ? 'text-[#ffb4ab]'
                          : sim.riskScore >= 45
                          ? 'text-[#F59E0B]'
                          : 'text-[#10B981]'
                      }`}
                    >
                      {sim.riskScore}
                    </span>
                    <div className="w-28 h-2 bg-[#313442] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          sim.riskScore >= 75
                            ? 'bg-[#ffb4ab]'
                            : sim.riskScore >= 45
                            ? 'bg-[#F59E0B]'
                            : 'bg-[#10B981]'
                        }`}
                        style={{ width: `${sim.riskScore}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
