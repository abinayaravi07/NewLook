import React, { useState } from 'react';
import { Persona } from '../types';

interface CustomAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (persona: Persona) => void;
}

export const CustomAgentModal: React.FC<CustomAgentModalProps> = ({ isOpen, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [focus, setFocus] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('smart_toy');

  if (!isOpen) return null;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newPersona: Persona = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      role: role.trim() || `${name.trim()} Agent`,
      focus: `Focus: ${focus.trim() || 'Custom strategic analysis'}`,
      description: description.trim() || 'Evaluates business decisions based on specialized domain criteria.',
      icon: icon || 'smart_toy',
      focusColor: 'primary',
      selected: true,
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    };

    onSave(newPersona);
    setName('');
    setRole('');
    setFocus('');
    setDescription('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div className="bg-[#1b1f2c] border border-[#424754]/50 rounded-xl max-w-md w-full p-6 shadow-2xl relative">
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#424754]/30">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#3B82F6]">smart_toy</span>
            <h3 className="text-lg font-bold text-[#dfe2f3]">Create Custom AI Agent</h3>
          </div>
          <button 
            onClick={onClose}
            className="text-[#8c909f] hover:text-white p-1 rounded-full cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase text-[#c2c6d6] mb-1">
              Agent Name / Title
            </label>
            <input 
              type="text" 
              required
              placeholder="e.g. Chief Product Officer, Venture Capitalist"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#171b28] border border-[#424754]/60 rounded-lg p-2.5 text-sm text-[#dfe2f3] focus:outline-none focus:border-[#3B82F6]"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-[#c2c6d6] mb-1">
              Primary Focus Area
            </label>
            <input 
              type="text" 
              placeholder="e.g. Retention, moat depth, unit economics"
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              className="w-full bg-[#171b28] border border-[#424754]/60 rounded-lg p-2.5 text-sm text-[#dfe2f3] focus:outline-none focus:border-[#3B82F6]"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-[#c2c6d6] mb-1">
              Reviewer Perspective / Description
            </label>
            <textarea 
              rows={3}
              placeholder="Describe how this agent evaluates proposals, what biases they hold, or key questions they ask..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[#171b28] border border-[#424754]/60 rounded-lg p-2.5 text-sm text-[#dfe2f3] focus:outline-none focus:border-[#3B82F6] resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-[#c2c6d6] mb-1">
              Agent Icon
            </label>
            <div className="flex gap-2">
              {['smart_toy', 'psychology', 'gavel', 'workspace_premium', 'trending_up', 'radar'].map((ic) => (
                <button
                  type="button"
                  key={ic}
                  onClick={() => setIcon(ic)}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center border cursor-pointer ${
                    icon === ic 
                      ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-[#3B82F6]' 
                      : 'bg-[#171b28] border-[#424754]/40 text-[#8c909f]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">{ic}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[#424754]/30">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-mono uppercase text-[#c2c6d6] border border-[#424754] hover:bg-[#313442] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#3B82F6] text-white text-xs font-mono uppercase font-bold hover:shadow-[0_0_15px_rgba(59,130,246,0.5)] transition-all cursor-pointer"
            >
              Add Agent
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
