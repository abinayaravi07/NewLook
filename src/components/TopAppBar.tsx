import React from 'react';
import { ViewMode } from '../types';

interface TopAppBarProps {
  currentView: ViewMode;
  setView: (view: ViewMode) => void;
  onNewSimulation?: () => void;
  onLogout?: () => void;
  currentUser?: {
    name?: string;
    email?: string;
    avatarUrl?: string;
  } | null;
}

export const TopAppBar: React.FC<TopAppBarProps> = ({ currentView, setView, onNewSimulation, onLogout, currentUser }) => {
  const isLanding = currentView === 'landing';
  const displayName = currentUser?.name || currentUser?.email || 'Strategy Lead';
  const initials = (displayName || 'N').trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('') || 'N';
  const avatarUrl = currentUser?.avatarUrl;

  return (
    <header className="fixed top-0 w-full z-50 bg-[#0f131f]/85 backdrop-blur-xl border-b border-[#424754]/50 shadow-sm transition-all duration-300 h-16">
      <div className="flex items-center justify-between px-4 sm:px-6 md:px-8 w-full h-full max-w-7xl mx-auto">
        {/* Brand Logo & Name */}
        <button 
          onClick={() => setView(isLanding ? 'landing' : 'dashboard')}
          className="flex items-center gap-3 group text-left cursor-pointer focus:outline-none"
        >
          <div className="w-8 h-8 rounded bg-[#3B82F6]/20 border border-[#3B82F6]/40 flex items-center justify-center text-[#adc6ff] group-hover:scale-105 transition-transform shadow-[0_0_12px_rgba(59,130,246,0.3)]">
            <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              bubble_chart
            </span>
          </div>
          <span className="font-bold text-xl tracking-tight text-[#adc6ff]">
            NewLook
          </span>
        </button>

        {/* Navigation Links or User Profile */}
        {isLanding ? (
          <nav className="hidden md:flex items-center gap-6">
            <button 
              onClick={() => setView('landing')} 
              className="text-[#c2c6d6] hover:text-white transition-colors text-sm font-medium cursor-pointer"
            >
              Product
            </button>
            <button 
              onClick={() => setView('landing')} 
              className="text-[#c2c6d6] hover:text-white transition-colors text-sm font-medium cursor-pointer"
            >
              Solutions
            </button>
            <button 
              onClick={() => setView('landing')} 
              className="text-[#c2c6d6] hover:text-white transition-colors text-sm font-medium cursor-pointer"
            >
              Pricing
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
            <button 
              onClick={() => setView('step1-idea')}
              className="hidden sm:flex items-center gap-2 bg-[#3B82F6] hover:bg-[#2563eb] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-[0_0_12px_rgba(59,130,246,0.4)] transition-all cursor-pointer active:scale-95"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              New Simulation
            </button>

            {currentUser && onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg border border-[#424754]/60 text-xs text-[#c2c6d6] hover:text-white hover:border-[#3B82F6]/60 transition-colors"
              >
                Log out
              </button>
            )}
            
            {/* User Profile Avatar */}
            <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setView('settings')}>
              {avatarUrl ? (
                <div className="w-8 h-8 rounded-full overflow-hidden border border-[#424754]/50 shadow-sm group-hover:border-[#3B82F6] transition-colors">
                  <img 
                    src={avatarUrl} 
                    alt={`${displayName} Avatar`} 
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#3B82F6]/20 text-[#adc6ff] border border-[#3B82F6]/40 text-[11px] font-bold shadow-sm group-hover:border-[#3B82F6] transition-colors">
                  {initials}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Mobile Hamburger toggle for Landing */}
        {isLanding && (
          <button 
            onClick={() => setView('landing')}
            className="md:hidden text-[#adc6ff] p-2 hover:bg-[#1b1f2c] rounded-lg cursor-pointer"
          >
            <span className="material-symbols-outlined">menu</span>
          </button>
        )}
      </div>
    </header>
  );
};
