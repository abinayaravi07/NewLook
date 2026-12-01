import React, { useState } from 'react';
import { AgentDebateMessage, Persona, Simulation, ViewMode } from '../types';

interface LiveSimulationViewProps {
  currentSimulation: Simulation | null;
  setView: (v: ViewMode) => void;
  isLoading?: boolean;
  streamMessages?: AgentDebateMessage[];
  streamProgress?: number;
  streamLabel?: string;
  error?: string;
  personas?: Persona[];
  onSendFollowUp?: (question: string, targetAgentName?: string) => Promise<void>;
  isSendingFollowUp?: boolean;
  onRetry?: () => void;
}

export const LiveSimulationView: React.FC<LiveSimulationViewProps> = ({
  currentSimulation,
  setView,
  isLoading = false,
  streamMessages = [],
  streamProgress = 0,
  streamLabel = '',
  error = '',
  personas = [],
  onSendFollowUp,
  isSendingFollowUp = false,
  onRetry,
}) => {
  const [question, setQuestion] = useState('');
  const [targetAgent, setTargetAgent] = useState('CFO Agent');

  const messages = isLoading
    ? streamMessages
    : currentSimulation?.messages || streamMessages;

  const progress = isLoading ? Math.max(10, streamProgress) : currentSimulation ? 100 : streamProgress;
  const phaseLabel = isLoading
    ? streamLabel || 'Phase 2: Risk & Viability Assessment'
    : error
    ? 'Simulation Interrupted'
    : 'Phase 3: Synthesis Complete';

  const handleFollowUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !onSendFollowUp || isSendingFollowUp) return;
    const text = question.trim();
    setQuestion('');
    await onSendFollowUp(text, targetAgent);
  };

  const agentOptions = Array.from(
    new Set([
      ...(personas.filter((p) => p.selected).map((p) => p.role || p.name)),
      ...(currentSimulation?.messages || []).filter((m) => !m.isUserAgent).map((m) => m.agentName),
      'CFO Agent',
      'Competitor CEO Agent',
      'CTO Agent',
    ])
  );

  return (
    <div className="flex-1 lg:ml-[280px] pt-20 md:pt-24 pb-36 px-4 sm:px-6 md:px-8 max-w-5xl mx-auto w-full relative">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#4d8eff]/10 rounded-full blur-[100px] pointer-events-none -z-10" />

      <div className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${error ? 'bg-[#ffb4ab]' : 'bg-[#3B82F6] pulse-glow'}`} />
            <h1 className="text-2xl sm:text-3xl font-bold text-[#dfe2f3]">
              {isLoading
                ? 'AI Review Board is debating live...'
                : error
                ? 'Simulation Error'
                : 'AI Review Board Debate Completed'}
            </h1>
          </div>

          {currentSimulation?.engine && (
            <span className="px-2.5 py-1 rounded-full bg-[#171b28] border border-[#424754]/50 font-mono text-[11px] text-[#adc6ff]">
              {currentSimulation.engine === 'gemini'
                ? `Gemini AI (${currentSimulation.model || 'gemini-2.5-flash'})`
                : 'Built-in Strategy Engine'}
            </span>
          )}
        </div>

        <div className="relative w-full h-2 bg-[#313442] rounded-full overflow-hidden mt-4">
          <div
            className={`absolute top-0 left-0 h-full rounded-full transition-all duration-500 overflow-hidden ${
              error ? 'bg-[#ffb4ab]' : 'bg-[#4d8eff]'
            }`}
            style={{ width: `${progress}%` }}
          >
            {isLoading && (
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-[scan_2s_ease-in-out_infinite]" />
            )}
          </div>
        </div>

        <div className="flex justify-between mt-2 font-mono text-xs text-[#c2c6d6]">
          <span>{phaseLabel}</span>
          <span className="text-[#adc6ff]">{progress}% Complete</span>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-[#93000a]/20 border border-[#93000a]/50 text-[#ffdad6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="material-symbols-outlined">error</span>
            <span>{error}</span>
          </div>
          {onRetry && (
            <button
              onClick={onRetry}
              className="px-4 py-1.5 rounded-lg bg-[#3B82F6] hover:bg-[#2563eb] text-white text-xs font-mono uppercase cursor-pointer shrink-0"
            >
              Retry Analysis
            </button>
          )}
        </div>
      )}

      <div className="flex flex-col gap-5">
        {messages.map((msg, idx) => (
          <div
            key={msg.id || idx}
            className={`glass-panel rounded-xl p-5 sm:p-6 shadow-[0_10px_30px_rgba(0,0,0,0.2)] relative overflow-hidden transition-all ${
              msg.isUserAgent
                ? 'ml-6 sm:ml-16 mr-0 bg-[#262a37]/60'
                : 'ml-0 mr-6 sm:mr-16 bg-[#0a0e1a]/80'
            }`}
          >
            <div
              className={`absolute top-0 w-1 h-full ${
                msg.isUserAgent
                  ? 'right-0 bg-[#3B82F6]'
                  : msg.riskBadge === 'HIGH RISK' || msg.riskBadge === 'CRITICAL'
                  ? 'left-0 bg-[#93000a]'
                  : msg.riskBadge === 'MEDIUM RISK'
                  ? 'left-0 bg-[#F59E0B]'
                  : 'left-0 bg-[#bec6e0]'
              }`}
            />

            <div className={`flex items-start gap-4 ${msg.isUserAgent ? 'flex-row-reverse' : ''}`}>
              <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-[#424754]/50">
                <img
                  src={
                    msg.avatarUrl ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                  }
                  alt={msg.agentName}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className={`flex-1 ${msg.isUserAgent ? 'text-right' : 'text-left'}`}>
                <div className={`flex items-center gap-2 mb-1.5 ${msg.isUserAgent ? 'justify-end' : 'justify-between'}`}>
                  <span className="font-semibold text-sm sm:text-base text-[#dfe2f3] flex items-center gap-2 flex-wrap">
                    {!msg.isUserAgent && msg.agentName}
                    {msg.riskBadge && (
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider border ${
                          msg.riskBadge === 'MEDIUM RISK'
                            ? 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#F59E0B]'
                            : 'bg-[#93000a]/20 border-[#93000a]/50 text-[#ffb4ab]'
                        }`}
                      >
                        {msg.riskBadge}
                      </span>
                    )}
                    {msg.isUserAgent && <span className="text-[#adc6ff] font-semibold">{msg.agentName}</span>}
                  </span>
                  <span className="font-mono text-xs text-[#8c909f]">{msg.timeAgo}</span>
                </div>

                <p className="text-sm sm:text-base text-[#c2c6d6] leading-relaxed italic">{msg.message}</p>
              </div>
            </div>
          </div>
        ))}

        {(isLoading || isSendingFollowUp) && (
          <div className="flex items-center gap-3 mt-2 ml-2 opacity-80">
            <div className="relative w-8 h-8 rounded-full bg-[#313442] border border-[#424754] flex items-center justify-center shadow-md">
              <span className="material-symbols-outlined text-[#adc6ff] text-sm animate-pulse">smart_toy</span>
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-[#3B82F6] rounded-full border-2 border-[#0f131f] pulse-glow" />
            </div>

            <div className="flex gap-1.5 bg-[#0a0e1a] px-3.5 py-2 rounded-full border border-[#424754]/40">
              <div className="w-1.5 h-1.5 rounded-full bg-[#adc6ff] animate-bounce [animation-delay:-0.3s]" />
              <div className="w-1.5 h-1.5 rounded-full bg-[#adc6ff] animate-bounce [animation-delay:-0.15s]" />
              <div className="w-1.5 h-1.5 rounded-full bg-[#adc6ff] animate-bounce" />
            </div>
          </div>
        )}
      </div>

      {/* Interactive Board Follow-up Q&A */}
      {!isLoading && currentSimulation && onSendFollowUp && (
        <form
          onSubmit={handleFollowUpSubmit}
          className="mt-8 bg-[#0a0e1a] border border-[#424754]/50 rounded-xl p-4 sm:p-5 shadow-lg"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <span className="font-mono text-xs text-[#adc6ff] uppercase tracking-wider flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px]">forum</span>
              Challenge or Ask the Board
            </span>
            <select
              value={targetAgent}
              onChange={(e) => setTargetAgent(e.target.value)}
              className="bg-[#171b28] border border-[#424754]/60 rounded-lg px-3 py-1.5 text-xs text-[#dfe2f3] focus:outline-none focus:border-[#3B82F6]"
            >
              {agentOptions.map((name) => (
                <option key={name} value={name}>
                  Ask: {name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. What if we launch with a $19/mo tier and partner with campus ambassadors?"
              className="flex-1 bg-[#171b28] border border-[#424754]/60 rounded-lg px-4 py-2.5 text-sm text-[#dfe2f3] placeholder:text-[#8c909f]/60 focus:outline-none focus:border-[#3B82F6]"
            />
            <button
              type="submit"
              disabled={!question.trim() || isSendingFollowUp}
              className="px-5 py-2.5 rounded-lg bg-[#3B82F6] hover:bg-[#2563eb] text-white text-xs font-mono uppercase font-bold disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]">send</span>
              <span>{isSendingFollowUp ? 'Thinking...' : 'Ask Board'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="fixed bottom-[75px] lg:bottom-8 left-0 lg:left-[280px] right-0 flex justify-center z-40 px-4 pointer-events-none">
        <div className="glass-panel rounded-full px-6 py-3 flex items-center gap-4 shadow-[0_20px_40px_rgba(0,0,0,0.6)] border-t border-[#3B82F6]/30 pointer-events-auto">
          {isLoading ? (
            <>
              <span className="material-symbols-outlined text-[#adc6ff] animate-spin">radar</span>
              <span className="font-mono text-xs text-[#dfe2f3] tracking-wider uppercase">
                {streamLabel || 'Synthesizing Insights...'}
              </span>
            </>
          ) : currentSimulation ? (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setView('sentiment')}
                className="px-4 py-1.5 rounded-full bg-[#262a37] text-[#adc6ff] hover:bg-[#313442] transition-colors font-mono text-xs uppercase flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">analytics</span>
                <span>Market Sentiment</span>
              </button>
              <button
                onClick={() => setView('report')}
                className="px-4 py-1.5 rounded-full bg-[#3B82F6] text-white hover:bg-[#2563eb] transition-colors font-mono text-xs uppercase font-bold flex items-center gap-1.5 cursor-pointer shadow-[0_0_10px_rgba(59,130,246,0.5)]"
              >
                <span className="material-symbols-outlined text-[16px]">assessment</span>
                <span>Executive Report</span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => setView('step2-board')}
              className="px-4 py-1.5 rounded-full bg-[#262a37] text-[#adc6ff] hover:bg-[#313442] font-mono text-xs uppercase cursor-pointer"
            >
              Back to Board Setup
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
