import React, { useState } from 'react';
import { MemoryItem } from '../types';

interface MemoryBankViewProps {
  memories: MemoryItem[];
  onAddMemory?: (memory: Omit<MemoryItem, 'id' | 'date' | 'createdAt'>) => Promise<void> | void;
  onDeleteMemory?: (id: string) => Promise<void> | void;
}

export const MemoryBankView: React.FC<MemoryBankViewProps> = ({
  memories,
  onAddMemory,
  onDeleteMemory,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [topic, setTopic] = useState('');
  const [summary, setSummary] = useState('');
  const [relevance, setRelevance] = useState<MemoryItem['relevance']>('High');

  const filtered = memories.filter(
    (m) =>
      m.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.summary.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !summary.trim() || !onAddMemory) return;
    await onAddMemory({ topic: topic.trim(), summary: summary.trim(), relevance });
    setTopic('');
    setSummary('');
    setRelevance('High');
    setIsAdding(false);
  };

  return (
    <div className="flex-1 lg:ml-[280px] pt-20 md:pt-24 pb-24 px-4 sm:px-6 md:px-8 max-w-6xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#dfe2f3]">Memory Bank</h1>
          <p className="text-sm text-[#c2c6d6] mt-1">
            Organizational learnings retained across simulation reviews and automatically fed into future board evaluations.
          </p>
        </div>

        {onAddMemory && (
          <button
            onClick={() => setIsAdding((prev) => !prev)}
            className="bg-[#3B82F6] hover:bg-[#2563eb] text-white text-xs font-mono uppercase font-bold px-4 py-2.5 rounded-lg flex items-center gap-2 cursor-pointer shadow-[0_0_12px_rgba(59,130,246,0.4)]"
          >
            <span className="material-symbols-outlined text-[16px]">{isAdding ? 'close' : 'add'}</span>
            <span>{isAdding ? 'Cancel' : 'Add Learning'}</span>
          </button>
        )}
      </div>

      {isAdding && (
        <form
          onSubmit={handleSubmit}
          className="mb-6 bg-[#0a0e1a] border border-[#3B82F6]/40 rounded-xl p-5 space-y-4 shadow-lg"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-mono uppercase text-[#c2c6d6] mb-1">Topic</label>
              <input
                type="text"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. SaaS Pricing Elasticity"
                className="w-full bg-[#171b28] border border-[#424754]/60 rounded-lg p-2.5 text-sm text-[#dfe2f3] focus:outline-none focus:border-[#3B82F6]"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase text-[#c2c6d6] mb-1">Relevance</label>
              <select
                value={relevance}
                onChange={(e) => setRelevance(e.target.value as MemoryItem['relevance'])}
                className="w-full bg-[#171b28] border border-[#424754]/60 rounded-lg p-2.5 text-sm text-[#dfe2f3] focus:outline-none focus:border-[#3B82F6]"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-[#c2c6d6] mb-1">Strategic Insight</label>
            <textarea
              rows={2}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Key constraint, market signal, or lesson to carry forward..."
              className="w-full bg-[#171b28] border border-[#424754]/60 rounded-lg p-2.5 text-sm text-[#dfe2f3] focus:outline-none focus:border-[#3B82F6] resize-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#3B82F6] hover:bg-[#2563eb] text-white text-xs font-mono uppercase font-bold cursor-pointer"
            >
              Save to Memory Bank
            </button>
          </div>
        </form>
      )}

      <div className="mb-6 relative max-w-md">
        <input
          type="text"
          placeholder="Search memory records..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-[#171b28] border border-[#424754]/60 rounded-lg py-2.5 pl-10 pr-4 text-sm text-[#dfe2f3] focus:outline-none focus:border-[#3B82F6]"
        />
        <span className="material-symbols-outlined absolute left-3 top-2.5 text-[#8c909f] text-[20px]">
          search
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#0a0e1a] border border-[#424754]/40 rounded-xl p-8 text-center text-sm text-[#c2c6d6]">
          {memories.length === 0
            ? 'No memory records yet. Complete a simulation or add a strategic insight above to build your organizational memory.'
            : 'No memory records match your search.'}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-[#0a0e1a] border border-[#424754]/40 rounded-xl p-5 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-bold text-sm text-[#dfe2f3]">{item.topic}</span>
                  <span className="font-mono text-[10px] text-[#8c909f] bg-[#171b28] px-2 py-0.5 rounded border border-[#424754]/30">
                    {item.date}
                  </span>
                </div>
                <p className="text-xs text-[#c2c6d6] leading-relaxed">{item.summary}</p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="px-3 py-1 rounded font-mono text-xs bg-[#3B82F6]/10 text-[#adc6ff] border border-[#3B82F6]/30">
                  Relevance: {item.relevance}
                </div>
                {onDeleteMemory && (
                  <button
                    type="button"
                    title="Delete memory"
                    onClick={() => onDeleteMemory(item.id)}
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
