import React from 'react';
import { ViewMode } from '../types';
import { HeroVisual } from '../components/HeroVisual';

interface LandingViewProps {
  setView: (view: ViewMode) => void;
  onStartSimulation?: () => void;
  onExploreDemo?: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ setView, onStartSimulation, onExploreDemo }) => {
  return (
    <div className="pt-20 pb-32 max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex flex-col items-center justify-center text-center py-12 md:py-16">
        {/* Background Ambient Blur Glows */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] sm:w-[800px] h-[600px] sm:h-[800px] bg-[#4d8eff]/5 rounded-full blur-[120px]" />
          <div className="absolute top-1/4 right-1/4 w-[300px] sm:w-[400px] h-[300px] sm:h-[400px] bg-[#571bc1]/5 rounded-full blur-[90px]" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto">
          {/* Platform Version Tag */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#262a37] border border-[#424754]/40 mb-6">
            <span className="w-2 h-2 rounded-full bg-[#adc6ff] animate-pulse" />
            <span className="font-mono text-xs text-[#c2c6d6] tracking-wider uppercase">
              AI Strategy Simulation Platform v2.0
            </span>
          </div>

          {/* Main Display Headline */}
          <h1 className="text-3xl sm:text-5xl md:text-[64px] md:leading-[72px] font-bold mb-6 tracking-tight text-[#dfe2f3]">
            Stress-test your ideas before the{' '}
            <span className="text-gradient">real world does.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg md:text-[18px] text-[#c2c6d6] max-w-2xl mx-auto mb-10 leading-relaxed">
            Build a virtual AI review board that challenges your strategy from financial, customer, competitive, technical, and compliance perspectives.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
            <button
              onClick={() => {
                if (onStartSimulation) onStartSimulation();
                else setView('step1-idea');
              }}
              className="w-full sm:w-auto bg-[#3B82F6] hover:bg-[#2563eb] text-white px-8 py-3.5 rounded-lg font-semibold text-base shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all flex items-center justify-center gap-2 active:scale-95 duration-150 cursor-pointer group"
            >
              <span>Start Simulation</span>
              <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-1">
                arrow_forward
              </span>
            </button>

            <button
              onClick={() => {
                if (onExploreDemo) onExploreDemo();
                else setView('dashboard');
              }}
              className="w-full sm:w-auto glass-panel px-8 py-3.5 rounded-lg font-semibold text-base text-[#adc6ff] hover:bg-[#313442]/50 transition-all flex items-center justify-center gap-2 active:scale-95 duration-150 border border-[#3B82F6]/50 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">
                play_circle
              </span>
              <span>Explore Demo</span>
            </button>
          </div>
        </div>

        {/* Hero Glassmorphic Network Graphic */}
        <HeroVisual />
      </section>

      {/* Bento Grid / Features Section */}
      <section className="py-20 relative">
        <div className="text-center mb-16">
          <h2 className="text-2xl sm:text-4xl font-bold mb-4 text-[#dfe2f3]">
            Intelligence at Every Angle
          </h2>
          <p className="text-base text-[#c2c6d6] max-w-2xl mx-auto">
            Configure your board, set constraints, and let our specialized models uncover blind spots in your strategic planning.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Large Feature 1 */}
          <div className="md:col-span-2 glass-panel rounded-xl p-8 glow-hover transition-all duration-300 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#4d8eff]/5 rounded-full blur-[60px] group-hover:bg-[#4d8eff]/10 transition-colors" />
            <span className="material-symbols-outlined text-[48px] text-[#adc6ff] mb-6">
              view_kanban
            </span>
            <h3 className="text-xl sm:text-2xl font-bold mb-2 text-[#dfe2f3]">
              Multi-Persona Evaluation
            </h3>
            <p className="text-[#c2c6d6] text-sm sm:text-base max-w-md leading-relaxed">
              Deploy up to 12 distinct AI personas simultaneously. Each model acts autonomously based on specialized industry training to stress-test your proposals.
            </p>
          </div>

          {/* Small Feature 1 */}
          <div className="glass-panel rounded-xl p-8 glow-hover transition-all duration-300">
            <span className="material-symbols-outlined text-[48px] text-[#d0bcff] mb-6">
              warning
            </span>
            <h3 className="text-xl font-bold mb-2 text-[#dfe2f3]">
              Risk Scoring
            </h3>
            <p className="text-[#c2c6d6] text-sm leading-relaxed">
              Get instant quantifiable metrics on operational, financial, and market risks.
            </p>
          </div>

          {/* Small Feature 2 */}
          <div className="glass-panel rounded-xl p-8 glow-hover transition-all duration-300">
            <span className="material-symbols-outlined text-[48px] text-[#bec6e0] mb-6">
              history
            </span>
            <h3 className="text-xl font-bold mb-2 text-[#dfe2f3]">
              Memory Bank
            </h3>
            <p className="text-[#c2c6d6] text-sm leading-relaxed">
              The board remembers past decisions, learning your company context over time.
            </p>
          </div>

          {/* Large Feature 2 */}
          <div className="md:col-span-2 glass-panel rounded-xl p-8 glow-hover transition-all duration-300 relative overflow-hidden">
            <div className="flex flex-col md:flex-row gap-8 items-center h-full">
              <div className="flex-1">
                <span className="material-symbols-outlined text-[48px] text-[#adc6ff] mb-6">
                  insights
                </span>
                <h3 className="text-xl sm:text-2xl font-bold mb-2 text-[#dfe2f3]">
                  Actionable Reports
                </h3>
                <p className="text-[#c2c6d6] text-sm sm:text-base mb-6 leading-relaxed">
                  Download comprehensive board packs with executive summaries, detailed objections, and suggested mitigation strategies.
                </p>
                <button 
                  onClick={() => setView('report')}
                  className="text-[#adc6ff] font-mono text-xs uppercase tracking-wider hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>View Sample Report</span>
                  <span className="material-symbols-outlined text-[16px]">
                    arrow_forward
                  </span>
                </button>
              </div>

              {/* Data Visualization Graphic Placeholder */}
              <div className="flex-1 w-full bg-[#1b1f2c] rounded-lg border border-[#424754]/30 p-4 relative h-48 overflow-hidden">
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between h-32 gap-2 opacity-80">
                  <div className="w-full bg-[#4d8eff]/30 rounded-t h-[40%]" />
                  <div className="w-full bg-[#4d8eff]/60 rounded-t h-[70%]" />
                  <div className="w-full bg-[#93000a]/60 rounded-t h-[20%]" />
                  <div className="w-full bg-[#4d8eff]/80 rounded-t h-[90%]" />
                  <div className="w-full bg-[#4d8eff]/40 rounded-t h-[50%]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
