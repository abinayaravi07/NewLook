import React from 'react';
import { Simulation, ViewMode } from '../types';

interface SentimentViewProps {
  currentSimulation: Simulation | null;
  setView: (v: ViewMode) => void;
}

export const SentimentView: React.FC<SentimentViewProps> = ({ currentSimulation, setView }) => {
  const sentiment = currentSimulation?.sentiment || {
    avgPositivePct: 62,
    promotersPct: 62,
    passivesPct: 23,
    detractorsPct: 15,
    concerns: [
      { title: 'Price points', tag: 'HIGH FREQUENCY', tagType: 'high-frequency', percentage: 75, icon: 'trending_up' },
      { title: 'Data privacy', tag: 'CRITICAL RISK', tagType: 'critical-risk', percentage: 85, icon: 'lock' },
    ],
    segments: [
      { name: 'Budget Student', size: 'Large', icon: 'school', positivePct: 20, neutralPct: 65, negativePct: 15, badgeText: '65% Neutral', badgeType: 'neutral' },
      { name: 'Premium Student', size: 'Medium', icon: 'workspace_premium', positivePct: 80, neutralPct: 15, negativePct: 5, badgeText: '80% Positive', badgeType: 'positive' },
      { name: 'Parent', size: 'Moderate', icon: 'family_restroom', positivePct: 20, neutralPct: 40, negativePct: 40, badgeText: '40% Negative', badgeType: 'negative' },
    ],
  };

  const circumference = 251.2;
  const total = Math.max(1, sentiment.promotersPct + sentiment.passivesPct + sentiment.detractorsPct);
  const promotersLen = (sentiment.promotersPct / total) * circumference;
  const passivesLen = (sentiment.passivesPct / total) * circumference;
  const detractorsLen = (sentiment.detractorsPct / total) * circumference;

  return (
    <div className="flex-1 lg:ml-[280px] pt-20 md:pt-24 pb-24 px-4 sm:px-6 md:px-8 max-w-6xl mx-auto w-full">
      <header className="mb-6">
        <div className="flex items-center gap-2 text-[#c2c6d6] mb-2 font-mono text-xs uppercase tracking-wider">
          <span className="material-symbols-outlined text-sm text-[#adc6ff]">science</span>
          <span>Simulated Market Reaction</span>
        </div>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#adc6ff]">Market Sentiment Analysis</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setView('live-simulation')}
              className="px-3.5 py-1.5 rounded-lg border border-[#424754] text-[#c2c6d6] hover:text-white hover:bg-[#313442] font-mono text-xs uppercase cursor-pointer"
            >
              Debate Stream
            </button>
            <button
              onClick={() => setView('report')}
              className="px-3.5 py-1.5 rounded-lg bg-[#3B82F6] text-white hover:bg-[#2563eb] font-mono text-xs uppercase font-bold cursor-pointer"
            >
              Executive Report
            </button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="bg-[#0a0e1a] border border-[#424754]/30 rounded-xl p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#4d8eff]/5 to-transparent pointer-events-none" />

            <h3 className="text-lg font-bold text-[#dfe2f3] mb-6 flex items-center justify-between relative z-10">
              <span>Aggregate Sentiment</span>
              <span className="font-mono text-xs text-[#8c909f]">
                {currentSimulation?.industry || 'Market Model'}
              </span>
            </h3>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-8 relative z-10">
              <div className="relative w-48 h-48 shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    className="text-[#8990a8]/30"
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    strokeDasharray={`${passivesLen} ${circumference}`}
                    strokeDashoffset={-promotersLen}
                  />
                  <circle
                    className="text-[#ffb4ab]"
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    strokeDasharray={`${detractorsLen} ${circumference}`}
                    strokeDashoffset={-(promotersLen + passivesLen)}
                  />
                  <circle
                    className="text-[#4d8eff]"
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    strokeDasharray={`${promotersLen} ${circumference}`}
                    strokeDashoffset={0}
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-[#dfe2f3] font-mono">
                    {sentiment.avgPositivePct}%
                  </span>
                  <span className="font-mono text-xs text-[#c2c6d6]">Avg Positive</span>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-6">
                  <div className="flex items-center gap-2.5">
                    <div className="w-3 h-3 rounded-full bg-[#4d8eff]" />
                    <span className="text-sm text-[#dfe2f3]">Positive (Promoters)</span>
                  </div>
                  <span className="font-mono text-xs text-[#adc6ff]">{sentiment.promotersPct}%</span>
                </div>
                <div className="flex items-center justify-between gap-6">
                  <div className="flex items-center gap-2.5">
                    <div className="w-3 h-3 rounded-full bg-[#8990a8]" />
                    <span className="text-sm text-[#dfe2f3]">Neutral (Passives)</span>
                  </div>
                  <span className="font-mono text-xs text-[#c2c6d6]">{sentiment.passivesPct}%</span>
                </div>
                <div className="flex items-center justify-between gap-6">
                  <div className="flex items-center gap-2.5">
                    <div className="w-3 h-3 rounded-full bg-[#ffb4ab]" />
                    <span className="text-sm text-[#dfe2f3]">Negative (Detractors)</span>
                  </div>
                  <span className="font-mono text-xs text-[#ffb4ab]">{sentiment.detractorsPct}%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#0a0e1a] border border-[#424754]/30 rounded-xl p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-[#571bc1]" />
            <h3 className="text-base font-bold text-[#dfe2f3] mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#d0bcff]">warning</span>
              <span>Common Concerns</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {sentiment.concerns.map((c, i) => (
                <div key={i} className="bg-[#1b1f2c] p-4 rounded-lg border border-[#424754]/20 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-mono text-[10px] uppercase tracking-wider ${
                        c.tagType === 'critical-risk' ? 'text-[#ffb4ab]' : 'text-[#d0bcff]'
                      }`}
                    >
                      {c.tag}
                    </span>
                    <span className="font-mono text-xs text-[#8c909f]">{c.percentage}%</span>
                  </div>
                  <span className="text-sm font-semibold text-[#dfe2f3]">{c.title}</span>
                  <div className="w-full bg-[#313442] rounded-full h-1.5 mt-1">
                    <div
                      className={`h-1.5 rounded-full ${c.tagType === 'critical-risk' ? 'bg-[#ffb4ab]' : 'bg-[#d0bcff]'}`}
                      style={{ width: `${c.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-4">
          <h3 className="text-base font-bold text-[#dfe2f3] flex items-center gap-2 px-1">
            <span className="material-symbols-outlined text-[#adc6ff]">group</span>
            <span>Segment Breakdown</span>
          </h3>

          <div className="flex flex-col gap-3">
            {sentiment.segments.map((seg, idx) => (
              <div
                key={idx}
                className="bg-[#0a0e1a] border border-[#424754]/30 rounded-xl p-5 relative overflow-hidden hover:border-[#424754]/60 transition-colors"
              >
                <div className="flex justify-between items-start mb-3 relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#313442] flex items-center justify-center border border-[#424754]/30">
                      <span className="material-symbols-outlined text-[#bec6e0] text-[20px]">{seg.icon}</span>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-[#dfe2f3]">{seg.name}</h4>
                      <span className="font-mono text-xs text-[#8c909f]">Segment Size: {seg.size}</span>
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded font-mono text-[11px] border ${
                      seg.badgeType === 'positive'
                        ? 'bg-[#4d8eff]/10 text-[#adc6ff] border-[#adc6ff]/20'
                        : seg.badgeType === 'negative'
                        ? 'bg-[#93000a]/20 text-[#ffb4ab] border-[#93000a]/40'
                        : 'bg-[#313442] text-[#bec6e0] border-[#424754]/20'
                    }`}
                  >
                    {seg.badgeText}
                  </span>
                </div>

                <div className="w-full bg-[#313442] rounded-full h-2 relative z-10 overflow-hidden flex">
                  <div className="bg-[#ffb4ab] h-full" style={{ width: `${seg.negativePct}%` }} />
                  <div className="bg-[#8990a8] h-full" style={{ width: `${seg.neutralPct}%` }} />
                  <div className="bg-[#4d8eff] h-full" style={{ width: `${seg.positivePct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-center gap-2 text-[#8c909f] bg-[#171b28] py-2.5 px-4 rounded-lg border border-[#424754]/20">
        <span className="material-symbols-outlined text-sm">info</span>
        <span className="font-mono text-xs italic">AI-generated simulation — directional model, not empirical survey data.</span>
      </div>
    </div>
  );
};
