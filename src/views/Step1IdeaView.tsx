import React, { useState } from 'react';
import { ViewMode } from '../types';

interface Step1IdeaViewProps {
  idea: string;
  setIdea: (v: string) => void;
  audience: string;
  setAudience: (v: string) => void;
  industry: string;
  setIndustry: (v: string) => void;
  goal: string;
  setGoal: (v: string) => void;
  setView: (v: ViewMode) => void;
}

export const Step1IdeaView: React.FC<Step1IdeaViewProps> = ({
  idea,
  setIdea,
  audience,
  setAudience,
  industry,
  setIndustry,
  goal,
  setGoal,
  setView,
}) => {
  const [errorMsg, setErrorMsg] = useState('');

  const handleNext = () => {
    if (!idea.trim()) {
      setErrorMsg('Please describe your business idea or strategy to continue.');
      return;
    }
    setErrorMsg('');
    setView('step2-board');
  };

  return (
    <div className="flex-1 lg:ml-[280px] pt-20 md:pt-24 pb-24 px-4 sm:px-6 md:px-8 max-w-4xl mx-auto w-full">
      {/* Header & Stepper */}
      <div className="flex flex-col gap-4 mb-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#dfe2f3]">
            Create New Simulation
          </h2>
          <button
            onClick={() => setView('dashboard')}
            className="text-[#8c909f] hover:text-white p-1 rounded-full cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Stepper Bar */}
        <div className="flex items-center w-full mt-2">
          {/* Step 1 */}
          <div className="flex flex-col items-center flex-1">
            <div className="w-8 h-8 rounded-full bg-[#4d8eff] text-[#00285d] flex items-center justify-center font-mono text-xs font-bold shadow-[0_0_15px_rgba(77,142,255,0.4)] border border-[#adc6ff]">
              1
            </div>
            <span className="font-mono text-xs text-[#adc6ff] mt-2 font-medium">Idea</span>
          </div>

          <div className="h-[2px] flex-1 bg-[#424754]/50 relative">
            <div className="absolute left-0 top-0 h-full bg-[#adc6ff] w-0 transition-all duration-500" />
          </div>

          {/* Step 2 */}
          <div className="flex flex-col items-center flex-1">
            <div className="w-8 h-8 rounded-full bg-[#262a37] border border-[#424754] text-[#8c909f] flex items-center justify-center font-mono text-xs">
              2
            </div>
            <span className="font-mono text-xs text-[#8c909f] mt-2">Board</span>
          </div>

          <div className="h-[2px] flex-1 bg-[#424754]/50" />

          {/* Step 3 */}
          <div className="flex flex-col items-center flex-1">
            <div className="w-8 h-8 rounded-full bg-[#262a37] border border-[#424754] text-[#8c909f] flex items-center justify-center font-mono text-xs">
              3
            </div>
            <span className="font-mono text-xs text-[#8c909f] mt-2">Review</span>
          </div>
        </div>
      </div>

      {/* Form Canvas */}
      <div className="bg-[#0a0e1a] border border-[#424754]/40 shadow-[0_10px_30px_rgba(0,0,0,0.5)] rounded-xl p-5 sm:p-8 flex flex-col gap-6 relative overflow-hidden backdrop-blur-xl">
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#adc6ff]/20 to-transparent" />

        {errorMsg && (
          <div className="p-3 rounded-lg bg-[#93000a]/20 border border-[#93000a]/50 text-[#ffdad6] text-xs font-mono flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">error</span>
            {errorMsg}
          </div>
        )}

        {/* Business Idea Field */}
        <div className="flex flex-col gap-2">
          <label className="font-mono text-xs text-[#c2c6d6] uppercase tracking-wider flex items-center gap-2" htmlFor="idea">
            <span className="material-symbols-outlined text-[16px] text-[#adc6ff]" style={{ fontVariationSettings: "'FILL' 1" }}>
              lightbulb
            </span>
            Business Idea / Strategy
          </label>
          <div className="relative glow-input border border-[#424754]/60 rounded-lg bg-[#171b28] overflow-hidden transition-colors">
            <textarea
              id="idea"
              rows={5}
              maxLength={500}
              placeholder="I want to launch an AI-powered study assistant for college students."
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              className="w-full bg-transparent border-none text-[#dfe2f3] font-sans text-sm focus:outline-none p-4 placeholder:text-[#8c909f]/50 resize-none"
            />
          </div>
          <p className="font-mono text-xs text-[#8c909f] mt-1 text-right">
            {idea.length}/500
          </p>
        </div>

        {/* Two Column Targets */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Target Audience */}
          <div className="flex flex-col gap-2">
            <label className="font-mono text-xs text-[#c2c6d6] uppercase tracking-wider flex items-center gap-2" htmlFor="audience">
              <span className="material-symbols-outlined text-[16px] text-[#bec6e0]" style={{ fontVariationSettings: "'FILL' 1" }}>
                groups
              </span>
              Target Audience
            </label>
            <div className="relative glow-input border border-[#424754]/60 rounded-lg bg-[#171b28]">
              <input
                id="audience"
                type="text"
                placeholder="e.g. College students, young professionals"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="w-full bg-transparent border-none text-[#dfe2f3] text-sm focus:outline-none p-3 placeholder:text-[#8c909f]/50"
              />
            </div>
          </div>

          {/* Industry */}
          <div className="flex flex-col gap-2">
            <label className="font-mono text-xs text-[#c2c6d6] uppercase tracking-wider flex items-center gap-2" htmlFor="industry">
              <span className="material-symbols-outlined text-[16px] text-[#d0bcff]" style={{ fontVariationSettings: "'FILL' 1" }}>
                domain
              </span>
              Industry
            </label>
            <div className="relative glow-input border border-[#424754]/60 rounded-lg bg-[#171b28]">
              <select
                id="industry"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full bg-transparent border-none text-[#dfe2f3] text-sm focus:outline-none p-3 appearance-none cursor-pointer"
              >
                <option value="" className="bg-[#171b28] text-[#8c909f]">Select Industry</option>
                <option value="EdTech" className="bg-[#171b28] text-[#dfe2f3]">EdTech</option>
                <option value="FinTech" className="bg-[#171b28] text-[#dfe2f3]">FinTech</option>
                <option value="HealthTech" className="bg-[#171b28] text-[#dfe2f3]">HealthTech</option>
                <option value="E-Commerce" className="bg-[#171b28] text-[#dfe2f3]">E-Commerce</option>
                <option value="SaaS" className="bg-[#171b28] text-[#dfe2f3]">SaaS</option>
                <option value="Other" className="bg-[#171b28] text-[#dfe2f3]">Other</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-[#8c909f]">
                <span className="material-symbols-outlined text-[20px]">expand_more</span>
              </div>
            </div>
          </div>
        </div>

        {/* Primary Goal */}
        <div className="flex flex-col gap-2">
          <label className="font-mono text-xs text-[#c2c6d6] uppercase tracking-wider flex items-center gap-2" htmlFor="goal">
            <span className="material-symbols-outlined text-[16px] text-[#adc6ff]" style={{ fontVariationSettings: "'FILL' 1" }}>
              flag
            </span>
            Primary Business Goal
          </label>
          <div className="relative glow-input border border-[#424754]/60 rounded-lg bg-[#171b28]">
            <input
              id="goal"
              type="text"
              placeholder="e.g. Achieve $1M ARR in 12 months"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full bg-transparent border-none text-[#dfe2f3] text-sm focus:outline-none p-3 placeholder:text-[#8c909f]/50"
            />
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex justify-end mt-6">
        <button
          onClick={handleNext}
          className="bg-[#3B82F6] hover:bg-[#2563eb] text-white font-semibold text-sm px-8 py-3 rounded-lg shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] transition-all flex items-center gap-2 cursor-pointer active:scale-95 group"
        >
          <span>Next: Build Board</span>
          <span className="material-symbols-outlined text-[18px] transition-transform group-hover:translate-x-1">
            arrow_forward
          </span>
        </button>
      </div>
    </div>
  );
};
