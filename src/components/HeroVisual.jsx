const HeroVisual = () => {
  return <div className="w-full max-w-5xl mt-16 md:mt-20 relative z-10">
      <div className="relative aspect-video rounded-xl glass-panel p-6 md:p-8 flex items-center justify-center overflow-hidden border-t border-t-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
        
        {
    /* Central Node */
  }
        <div className="absolute inset-0 flex items-center justify-center z-20">
          <div className="w-28 h-28 md:w-36 md:h-36 rounded-full bg-[#313442] border border-[#adc6ff]/40 flex flex-col items-center justify-center shadow-[0_0_40px_rgba(77,142,255,0.3)] animate-pulse">
            <span className="material-symbols-outlined text-[32px] md:text-[40px] text-[#adc6ff] mb-1 md:mb-2" style={{ fontVariationSettings: "'FILL' 1" }}>
              lightbulb
            </span>
            <span className="font-mono text-xs md:text-sm text-[#adc6ff] font-medium tracking-wide">
              Your Idea
            </span>
          </div>
        </div>

        {
    /* Connecting Lines (SVG) */
  }
        <svg className="absolute inset-0 w-full h-full z-10" preserveAspectRatio="none">
          <line x1="50%" y1="50%" x2="50%" y2="18%" stroke="rgba(173,198,255,0.3)" strokeDasharray="4" strokeWidth="2" />
          <line x1="50%" y1="50%" x2="20%" y2="30%" stroke="rgba(173,198,255,0.3)" strokeDasharray="4" strokeWidth="2" />
          <line x1="50%" y1="50%" x2="80%" y2="30%" stroke="rgba(173,198,255,0.3)" strokeDasharray="4" strokeWidth="2" />
          <line x1="50%" y1="50%" x2="20%" y2="70%" stroke="rgba(173,198,255,0.3)" strokeDasharray="4" strokeWidth="2" />
        </svg>

        {
    /* Surrounding Nodes */
  }
        {
    /* Top Center: Legal AI */
  }
        <div className="absolute top-[12%] left-1/2 -translate-x-1/2 z-20">
          <div className="glass-panel p-2.5 md:p-3 rounded-lg flex items-center gap-3 border border-[#424754]/50 shadow-lg">
            <div className="w-9 h-9 rounded bg-[#93000a]/20 flex items-center justify-center border border-[#93000a]/50">
              <span className="material-symbols-outlined text-[#ffdad6] text-[20px]">gavel</span>
            </div>
            <div>
              <div className="font-mono text-xs text-[#dfe2f3] font-medium">Legal AI</div>
              <div className="text-[10px] text-[#ffb4ab] font-mono">High Risk Detected</div>
            </div>
          </div>
        </div>

        {
    /* Top Left: Financial AI */
  }
        <div className="absolute top-[28%] left-[10%] sm:left-[18%] -translate-x-1/2 z-20">
          <div className="glass-panel p-2.5 md:p-3 rounded-lg flex items-center gap-3 border border-[#424754]/50 shadow-lg">
            <div className="w-9 h-9 rounded bg-[#4d8eff]/20 flex items-center justify-center border border-[#adc6ff]/30">
              <span className="material-symbols-outlined text-[#adc6ff] text-[20px]">monitoring</span>
            </div>
            <div>
              <div className="font-mono text-xs text-[#dfe2f3] font-medium">Financial AI</div>
              <div className="text-[10px] text-[#adc6ff] font-mono">Analyzing ROI</div>
            </div>
          </div>
        </div>

        {
    /* Top Right: Tech AI */
  }
        <div className="absolute top-[28%] right-[10%] sm:right-[18%] translate-x-1/2 z-20">
          <div className="glass-panel p-2.5 md:p-3 rounded-lg flex items-center gap-3 border border-[#424754]/50 shadow-lg">
            <div className="w-9 h-9 rounded bg-[#571bc1]/20 flex items-center justify-center border border-[#d0bcff]/30">
              <span className="material-symbols-outlined text-[#d0bcff] text-[20px]">memory</span>
            </div>
            <div>
              <div className="font-mono text-xs text-[#dfe2f3] font-medium">Tech AI</div>
              <div className="text-[10px] text-[#d0bcff] font-mono">Checking Stack</div>
            </div>
          </div>
        </div>

        {
    /* Bottom Left: Customer AI */
  }
        <div className="absolute bottom-[22%] left-[10%] sm:left-[18%] -translate-x-1/2 z-20">
          <div className="glass-panel p-2.5 md:p-3 rounded-lg flex items-center gap-3 border border-[#424754]/50 shadow-lg">
            <div className="w-9 h-9 rounded bg-[#8990a8]/20 flex items-center justify-center border border-[#bec6e0]/30">
              <span className="material-symbols-outlined text-[#bec6e0] text-[20px]">groups</span>
            </div>
            <div>
              <div className="font-mono text-xs text-[#dfe2f3] font-medium">Customer AI</div>
              <div className="text-[10px] text-[#bec6e0] font-mono">Sentiment Check</div>
            </div>
          </div>
        </div>

      </div>
    </div>;
};
export {
  HeroVisual
};
