import React, { useState } from 'react';
import { Persona } from '../types';
import { CustomAgentModal } from '../components/CustomAgentModal';

interface BoardMembersViewProps {
  personas: Persona[];
  onAddPersona: (p: Persona) => void;
  onDeletePersona?: (id: string) => void;
  onTogglePersona?: (id: string) => void;
}

export const BoardMembersView: React.FC<BoardMembersViewProps> = ({
  personas,
  onAddPersona,
  onDeletePersona,
  onTogglePersona,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="flex-1 lg:ml-[280px] pt-20 md:pt-24 pb-24 px-4 sm:px-6 md:px-8 max-w-7xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#dfe2f3]">Board Members</h1>
          <p className="text-sm text-[#c2c6d6] mt-1">
            Manage active AI reviewers, toggle default seats, or construct custom strategic personas.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-[#3B82F6] hover:bg-[#2563eb] text-white text-xs font-mono uppercase font-bold px-5 py-2.5 rounded-lg flex items-center gap-2 cursor-pointer shadow-[0_0_12px_rgba(59,130,246,0.4)]"
        >
          <span className="material-symbols-outlined text-[16px]">add</span>
          <span>Add Custom Member</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {personas.map((p) => {
          const isSelected = Boolean(p.selected);
          return (
            <div
              key={p.id}
              className={`bg-[#0a0e1a] border rounded-xl p-6 flex flex-col justify-between gap-4 shadow-lg transition-colors ${
                isSelected ? 'border-[#3B82F6]/50' : 'border-[#424754]/40 opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-4">
                  <img
                    src={
                      p.avatarUrl ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                    }
                    alt={p.name}
                    className="w-12 h-12 rounded-full object-cover border border-[#424754]"
                  />
                  <div>
                    <h3 className="text-base font-bold text-[#dfe2f3]">{p.name}</h3>
                    <span className="text-xs font-mono text-[#adc6ff]">{p.role}</span>
                  </div>
                </div>

                {p.isCustom && onDeletePersona && (
                  <button
                    type="button"
                    title="Delete custom member"
                    onClick={() => onDeletePersona(p.id)}
                    className="p-1.5 rounded-lg text-[#8c909f] hover:text-[#ffb4ab] hover:bg-[#93000a]/20 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                )}
              </div>

              <p className="text-xs text-[#c2c6d6] leading-relaxed">{p.description}</p>

              <div className="pt-3 border-t border-[#424754]/30 flex justify-between items-center text-xs font-mono text-[#8c909f]">
                <span className="truncate pr-2">{p.focus}</span>
                {onTogglePersona && (
                  <button
                    type="button"
                    onClick={() => onTogglePersona(p.id)}
                    className={`px-2.5 py-1 rounded text-[11px] uppercase cursor-pointer shrink-0 border ${
                      isSelected
                        ? 'bg-[#3B82F6]/15 border-[#3B82F6]/40 text-[#adc6ff]'
                        : 'bg-[#171b28] border-[#424754]/50 text-[#8c909f]'
                    }`}
                  >
                    {isSelected ? 'Active' : 'Inactive'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <CustomAgentModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={onAddPersona} />
    </div>
  );
};
