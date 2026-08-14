import React, { useState } from 'react';
import { Persona, ViewMode } from '../types';
import { CustomAgentModal } from '../components/CustomAgentModal';

interface Step2BoardViewProps {
  personas: Persona[];
  onTogglePersona: (id: string) => void;
  onAddCustomPersona: (persona: Persona) => void;
  onStartAnalysis: () => void;
  setView: (v: ViewMode) => void;
}

export const Step2BoardView: React.FC<Step2BoardViewProps> = ({
  personas,
  onTogglePersona,
  onAddCustomPersona,
  onStartAnalysis,
  setView,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="flex-1 lg:ml-[280px] pt-20 md:pt-24 pb-24 px-4 sm:px-6 md:px-8 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2 text-[#adc6ff] font-mono text-xs uppercase tracking-wider">
          <span>Step 2 of 3</span>
          <div className="h-1 w-12 bg-[#313442] rounded-full overflow-hidden">
            <div className="h-full bg-[#3B82F6] w-2/3" />
          </div>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#dfe2f3] mb-2">
          Build Your AI Review Board
        </h1>
        <p className="text-sm sm:text-base text-[#c2c6d6] max-w-2xl leading-relaxed">
          Select the strategic personas you want to evaluate your proposal. A diverse board yields more robust analysis.
        </p>
      </div>

      {/* Persona Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 mb-10">
        {personas.map((p) => {
          const isSelected = !!p.selected;
          return (
            <button
              key={p.id}
              onClick={() => onTogglePersona(p.id)}
              className={`rounded-xl p-6 text-left flex flex-col justify-between gap-4 relative transition-all duration-200 cursor-pointer border ${
                isSelected
                  ? 'bg-[#3B82F6]/10 border-[#3B82F6] shadow-[inset_0_0_15px_rgba(59,130,246,0.2)]'
                  : 'bg-[#0a0e1a] border-[#30293b]/50 hover:bg-[#111827]/60 hover:border-[#3B82F6]/40'
              }`}
            >
              {/* Checkmark or Add indicator */}
              <div className="absolute top-4 right-4">
                {isSelected ? (
                  <span className="material-symbols-outlined text-[#3B82F6]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    check_circle
                  </span>
                ) : (
                  <span className="material-symbols-outlined text-[#8c909f] hover:text-white transition-colors">
                    add_circle
                  </span>
                )}
              </div>

              {/* Icon */}
              <div className="w-12 h-12 rounded-lg bg-[#313442]/60 flex items-center justify-center border border-[#424754]/30 shrink-0">
                <span className={`material-symbols-outlined text-2xl ${isSelected ? 'text-[#3B82F6]' : 'text-[#dfe2f3]'}`}>
                  {p.icon}
                </span>
              </div>

              {/* Details */}
              <div>
                <h3 className="text-base font-bold text-[#dfe2f3] mb-1">
                  {p.name}
                </h3>
                <div className="inline-block px-2 py-0.5 rounded bg-[#313442]/50 border border-[#424754]/40 mb-2.5">
                  <span className="font-mono text-[11px] text-[#d0bcff]">
                    {p.focus}
                  </span>
                </div>
                <p className="text-xs text-[#c2c6d6] leading-relaxed">
                  {p.description}
                </p>
              </div>
            </button>
          );
        })}

        {/* Create Custom Agent Button Card */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="glass-panel rounded-xl p-6 text-center flex flex-col items-center justify-center gap-3 hover:bg-[#313442]/40 transition-colors border-dashed border-2 border-[#424754]/60 cursor-pointer min-h-[220px]"
        >
          <div className="w-12 h-12 rounded-full bg-[#313442]/50 flex items-center justify-center border border-[#424754]/30">
            <span className="material-symbols-outlined text-[#3B82F6] text-2xl">add</span>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#adc6ff] mb-1">Create Custom Agent</h3>
            <p className="text-xs text-[#c2c6d6]">
              Define specific parameters and biases for a unique reviewer.
            </p>
          </div>
        </button>
      </div>

      {/* Action Footer */}
      <div className="flex justify-between items-center border-t border-[#424754]/30 pt-6">
        <button
          onClick={() => setView('step1-idea')}
          className="px-6 py-2.5 rounded-lg border border-[#424754] text-[#dfe2f3] hover:bg-[#313442] transition-colors font-mono text-xs tracking-wider uppercase cursor-pointer"
        >
          Back
        </button>

        <button
          onClick={onStartAnalysis}
          className="px-8 py-3 rounded-lg bg-[#3B82F6] hover:bg-[#2563eb] text-white hover:shadow-[0_0_20px_rgba(59,130,246,0.5)] transition-all flex items-center gap-2 font-mono text-xs tracking-wider uppercase font-bold cursor-pointer active:scale-95"
          style={{ borderTop: '1px solid rgba(255,255,255,0.3)' }}
        >
          <span>Start Analysis</span>
          <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
        </button>
      </div>

      {/* Custom Agent Modal */}
      <CustomAgentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={onAddCustomPersona}
      />
    </div>
  );
};
