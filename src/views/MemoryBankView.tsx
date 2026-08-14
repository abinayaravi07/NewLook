import React, { useState } from 'react';
import { MOCK_MEMORY_BANK } from '../data/mockData';

export const MemoryBankView: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = MOCK_MEMORY_BANK.filter((m) =>
    m.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.summary.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 lg:ml-[280px] pt-20 md:pt-24 pb-24 px-4 sm:px-6 md:px-8 max-w-6xl mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#dfe2f3]">Memory Bank</h1>
        <p className="text-sm text-[#c2c6d6] mt-1">
          Historical organizational learnings retained across past simulation reviews to refine board evaluations.
        </p>
      </div>

      {/* Search Input */}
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

      <div className="flex flex-col gap-4">
        {filtered.map((item) => (
          <div key={item.id} className="bg-[#0a0e1a] border border-[#424754]/40 rounded-xl p-5 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <span className="font-bold text-sm text-[#dfe2f3]">{item.topic}</span>
                <span className="font-mono text-[10px] text-[#8c909f] bg-[#171b28] px-2 py-0.5 rounded border border-[#424754]/30">{item.date}</span>
              </div>
              <p className="text-xs text-[#c2c6d6] leading-relaxed">{item.summary}</p>
            </div>

            <div className="px-3 py-1 rounded font-mono text-xs bg-[#3B82F6]/10 text-[#adc6ff] border border-[#3B82F6]/30 shrink-0">
              Relevance: {item.relevance}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
