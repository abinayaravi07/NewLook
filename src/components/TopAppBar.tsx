import React, { useState } from 'react';
import { ViewMode } from '../types';

interface TopAppBarProps {
  currentView: ViewMode;
  setView: (view: ViewMode) => void;
  onNewSimulation?: () => void;
  onLogout?: () => void;
  isDemo?: boolean;
  currentUser?: {
    name?: string;
    email?: string;
    avatarUrl?: string;
  } | null;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({
  currentView,
  setView,
  onNewSimulation,
  onLogout,
  isDemo = false,
  currentUser,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isLanding = currentView === 'landing';
  const displayName = currentUser?.name || currentUser?.email || 'Strategy Lead';
  const initials =
    (displayName || 'N')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'N';
  const avatarUrl = currentUser?.avatarUrl;

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 w-full z-50 bg-[#0f131f]/85 backdrop-blur-xl border-b border-[#424754]/50 shadow-sm transition-all duration-300 h-16">
      <div className="flex items-center justify-between px-4 sm:px-6 md:px-8 w-full h-full max-w-7xl mx-auto">
        <button
          onClick={() => setView(isLanding ? 'landing' : currentUser ? 'dashboard' : 'landing')}
          className="flex items-center gap-3 group text-left cursor-pointer focus:outline-none"
        >
          <div className="w-8 h-8 rounded bg-[#3B82F6]/20 border border-[#3B82F6]/40 flex items-center justify-center text-[#adc6ff] group-hover:scale-105 transition-transform shadow-[0_0_12px_rgba(59,130,246,0.3)]">
            <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              bubble_chart
            </span>
          </div>
          <span className="font-bold text-xl tracking-tight text-[#adc6ff]">NewLook</span>
        </button>

        {isLanding ? (
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => scrollToSection('features-section')}
              className="text-[#c2c6d6] hover:text-white transition-colors text-sm font-medium cursor-pointer"
            >
              Product
            </button>
            <button
              onClick={() => scrollToSection('solutions-section')}
              className="text-[#c2c6d6] hover:text-white transition-colors text-sm font-medium cursor-pointer"
            >
              Solutions
            </button>
            <button
              onClick={() => setView('login')}
              className="text-[#c2c6d6] hover:text-white transition-colors text-sm font-medium cursor-pointer"
            >
              Log in
            </button>
            <button
              onClick={() => {
                if (onNewSimulation) onNewSimulation();
                else setView('register');
              }}
              className="bg-[#3B82F6] hover:bg-[#2563eb] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:shadow-[0_0_15px_rgba(59,130,246,0.5)] transition-all cursor-pointer active:scale-95"
            >
              Start Free
            </button>
          </nav>
        ) : (
          <div className="flex items-center gap-3">
            {isDemo && (
              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#F59E0B] font-mono text-[11px] uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-pulse" />
                Demo Mode
              </span>
            )}

            {currentUser ? (
              <>
                <button
                  onClick={() => (onNewSimulation ? onNewSimulation() : setView('step1-idea'))}
                  className="hidden sm:flex items-center gap-2 bg-[#3B82F6] hover:bg-[#2563eb] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-[0_0_12px_rgba(59,130,246,0.4)] transition-all cursor-pointer active:scale-95"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                  New Simulation
                </button>

                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg border border-[#424754]/60 text-xs text-[#c2c6d6] hover:text-white hover:border-[#3B82F6]/60 transition-colors cursor-pointer"
                  >
                    {isDemo ? 'Exit Demo' : 'Log out'}
                  </button>
                )}

                <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setView('settings')}>
                  {avatarUrl ? (
                    <div className="w-8 h-8 rounded-full overflow-hidden border border-[#424754]/50 shadow-sm group-hover:border-[#3B82F6] transition-colors">
                      <img src={avatarUrl} alt={`${displayName} Avatar`} className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#3B82F6]/20 text-[#adc6ff] border border-[#3B82F6]/40 text-[11px] font-bold shadow-sm group-hover:border-[#3B82F6] transition-colors">
                      {initials}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setView('login')}
                  className="px-3 py-1.5 rounded-lg border border-[#424754]/60 text-xs text-[#c2c6d6] hover:text-white cursor-pointer"
                >
                  Log in
                </button>
                <button
                  onClick={() => setView('register')}
                  className="bg-[#3B82F6] hover:bg-[#2563eb] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Sign up
                </button>
              </div>
            )}
          </div>
        )}

        {isLanding && (
          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="md:hidden text-[#adc6ff] p-2 hover:bg-[#1b1f2c] rounded-lg cursor-pointer"
          >
            <span className="material-symbols-outlined">{mobileMenuOpen ? 'close' : 'menu'}</span>
          </button>
        )}
      </div>

      {isLanding && mobileMenuOpen && (
        <div className="md:hidden bg-[#0a0e1a]/95 backdrop-blur-xl border-b border-[#424754]/50 px-4 py-4 flex flex-col gap-3">
          <button
            onClick={() => scrollToSection('features-section')}
            className="text-left text-sm text-[#c2c6d6] hover:text-white py-1.5 cursor-pointer"
          >
            Product
          </button>
          <button
            onClick={() => scrollToSection('solutions-section')}
            className="text-left text-sm text-[#c2c6d6] hover:text-white py-1.5 cursor-pointer"
          >
            Solutions
          </button>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              setView('login');
            }}
            className="text-left text-sm text-[#c2c6d6] hover:text-white py-1.5 cursor-pointer"
          >
            Log in
          </button>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              if (onNewSimulation) onNewSimulation();
              else setView('register');
            }}
            className="bg-[#3B82F6] text-white px-4 py-2 rounded-lg text-sm font-semibold text-center cursor-pointer"
          >
            Start Free
          </button>
        </div>
      )}
    </header>
  );
};
