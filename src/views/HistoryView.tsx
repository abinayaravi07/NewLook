import React, { useState } from 'react';
import { Simulation, ViewMode } from '../types';

interface HistoryViewProps {
  simulations: Simulation[];
  setView: (v: ViewMode) => void;
  onSelectSimulation: (s: Simulation) => void;
  onDeleteSimulation?: (simId: string) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  simulations,
  setView,
  onSelectSimulation,
  onDeleteSimulation,
}) => {
  const [filter, setFilter] = useState('');

  const filtered = simulations.filter(
    (s) =>
      s.title.toLowerCase().includes(filter.toLowerCase()) ||
      s.industry.toLowerCase().includes(filter.toLowerCase()) ||
      s.idea.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="flex-1 lg:ml-[280px] pt-20 md:pt-24 pb-24 px-4 sm:px-6 md:px-8 max-w-6xl mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#dfe2f3]">Simulation History</h1>
        <p className="text-sm text-[#c2c6d6] mt-1">
          Archive of all completed strategy reviews. Click any record to inspect its full report or debate.
        </p>
      </div>

      <div className="mb-6 relative max-w-md">
        <input
          type="text"
          placeholder="Filter by title, industry, or idea..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full bg-[#171b28] border border-[#424754]/60 rounded-lg py-2.5 pl-10 pr-4 text-sm text-[#dfe2f3] focus:outline-none focus:border-[#3B82F6]"
        />
        <span className="material-symbols-outlined absolute left-3 top-2.5 text-[#8c909f] text-[20px]">
          filter_list
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#0a0e1a] border border-[#424754]/40 rounded-xl p-8 text-center">
          <p className="text-sm text-[#c2c6d6] mb-4">
            {simulations.length === 0
              ? 'No simulations recorded yet. Run your first board review to populate history.'
              : 'No simulations match your filter.'}
          </p>
          {simulations.length === 0 && (
            <button
              onClick={() => setView('step1-idea')}
              className="px-5 py-2 rounded-lg bg-[#3B82F6] hover:bg-[#2563eb] text-white text-xs font-semibold cursor-pointer"
            >
              Start New Simulation
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((sim) => (
            <div
              key={sim.id}
              onClick={() => {
                onSelectSimulation(sim);
                setView('report');
              }}
              className="bg-[#0a0e1a] border border-[#424754]/40 rounded-xl p-5 hover:border-[#3B82F6]/50 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-base text-[#dfe2f3] truncate">{sim.title}</h3>
                  <span className="font-mono text-xs text-[#8c909f] shrink-0">{sim.date}</span>
                </div>
                <p className="text-xs text-[#c2c6d6] mt-1 line-clamp-1">{sim.idea}</p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="font-mono text-xs text-[#c2c6d6]">
                  Industry: <span className="text-[#dfe2f3] font-semibold">{sim.industry}</span>
                </div>
                <div
                  className={`px-2.5 py-1 rounded font-mono text-xs font-bold ${
                    sim.riskScore >= 75
                      ? 'bg-[#93000a]/20 text-[#ffb4ab]'
                      : sim.riskScore >= 45
                      ? 'bg-[#F59E0B]/20 text-[#F59E0B]'
                      : 'bg-[#10B981]/20 text-[#10B981]'
                  }`}
                >
                  Risk: {sim.riskScore}/100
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
          ))}
        </div>
      )}
    </div>
  );
};
