import React from 'react';
import { ViewMode } from '../types';

interface NavigationDrawerProps {
  currentView: ViewMode;
  setView: (view: ViewMode) => void;
  isDemo?: boolean;
  currentUser?: {
    name?: string;
    email?: string;
    avatarUrl?: string;
  } | null;
}

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  currentView,
  setView,
  isDemo = false,
  currentUser,
}) => {
  const isSimulateActive = [
    'step1-idea',
    'step2-board',
    'live-simulation',
    'sentiment',
    'report',
  ].includes(currentView);
  const displayName = currentUser?.name || currentUser?.email || 'Guest Visitor';
  const initials =
    (displayName || 'N')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'N';
  const avatarUrl = currentUser?.avatarUrl;

  return (
    <>
      <aside className="fixed left-0 top-0 h-screen z-40 hidden lg:flex flex-col bg-[#1b1f2c] text-[#dfe2f3] w-[280px] border-r border-[#424754]/30 shadow-lg pt-16">
        <div className="p-6 border-b border-[#424754]/30 flex items-center gap-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={`${displayName}`}
              className="w-12 h-12 rounded-full object-cover border border-[#424754]/50"
            />
          ) : (
            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-[#3B82F6]/20 text-[#adc6ff] border border-[#3B82F6]/40 text-sm font-bold shrink-0">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <div className="font-semibold text-sm text-[#dfe2f3] truncate">{displayName}</div>
            <div className="text-xs text-[#c2c6d6]">
              {isDemo ? 'Interactive Demo' : currentUser ? 'Pro Strategy Workspace' : 'Not Signed In'}
            </div>
            <div className="font-mono text-[11px] text-[#8c909f] mt-0.5">v2.4.0</div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-1 px-2">
          <button
            onClick={() => setView('dashboard')}
            className={`flex items-center gap-3 px-4 py-3 rounded-r-full text-sm transition-colors text-left cursor-pointer ${
              currentView === 'dashboard'
                ? 'bg-[#571bc1] text-[#c4abff] border-l-4 border-[#adc6ff] font-medium'
                : 'text-[#c2c6d6] hover:bg-[#313442]/50 hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">dashboard</span>
            Dashboard
          </button>

          <button
            onClick={() => setView('step1-idea')}
            className={`flex items-center gap-3 px-4 py-3 rounded-r-full text-sm transition-colors text-left cursor-pointer ${
              isSimulateActive
                ? 'bg-[#571bc1] text-[#c4abff] border-l-4 border-[#adc6ff] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]'
                : 'text-[#c2c6d6] hover:bg-[#313442]/50 hover:text-white'
            }`}
          >
            <span
              className="material-symbols-outlined text-[20px]"
              style={{ fontVariationSettings: isSimulateActive ? "'FILL' 1" : "'FILL' 0" }}
            >
              play_circle
            </span>
            Simulations
          </button>

          <button
            onClick={() => setView('board-members')}
            className={`flex items-center gap-3 px-4 py-3 rounded-r-full text-sm transition-colors text-left cursor-pointer ${
              currentView === 'board-members'
                ? 'bg-[#571bc1] text-[#c4abff] border-l-4 border-[#adc6ff] font-medium'
                : 'text-[#c2c6d6] hover:bg-[#313442]/50 hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">groups</span>
            Board Members
          </button>

          <button
            onClick={() => setView('memory-bank')}
            className={`flex items-center gap-3 px-4 py-3 rounded-r-full text-sm transition-colors text-left cursor-pointer ${
              currentView === 'memory-bank'
                ? 'bg-[#571bc1] text-[#c4abff] border-l-4 border-[#adc6ff] font-medium'
                : 'text-[#c2c6d6] hover:bg-[#313442]/50 hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">psychology</span>
            Memory Bank
          </button>

          <button
            onClick={() => setView('history')}
            className={`flex items-center gap-3 px-4 py-3 rounded-r-full text-sm transition-colors text-left cursor-pointer ${
              currentView === 'history'
                ? 'bg-[#571bc1] text-[#c4abff] border-l-4 border-[#adc6ff] font-medium'
                : 'text-[#c2c6d6] hover:bg-[#313442]/50 hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">history</span>
            History
          </button>

          <button
            onClick={() => setView('settings')}
            className={`flex items-center gap-3 px-4 py-3 rounded-r-full text-sm transition-colors text-left cursor-pointer ${
              currentView === 'settings'
                ? 'bg-[#571bc1] text-[#c4abff] border-l-4 border-[#adc6ff] font-medium'
                : 'text-[#c2c6d6] hover:bg-[#313442]/50 hover:text-white'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">settings</span>
            Settings
          </button>
        </div>
      </aside>

      <nav className="lg:hidden fixed bottom-0 left-0 w-full flex justify-around items-center px-4 py-2.5 bg-[#0f131f]/90 backdrop-blur-lg border-t border-[#424754]/30 shadow-[0_-4px_20px_rgba(0,0,0,0.5)] z-50 rounded-t-xl">
        <button
          onClick={() => setView('dashboard')}
          className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl text-xs transition-transform active:scale-90 cursor-pointer ${
            currentView === 'dashboard' || currentView === 'landing'
              ? 'bg-[#4d8eff]/20 text-[#adc6ff] font-medium'
              : 'text-[#8c909f] hover:text-[#adc6ff]'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">home</span>
          <span className="mt-0.5 text-[10px]">Home</span>
        </button>

        <button
          onClick={() => setView('step1-idea')}
          className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl text-xs transition-transform active:scale-90 cursor-pointer ${
            isSimulateActive
              ? 'bg-[#4d8eff]/20 text-[#adc6ff] font-bold'
              : 'text-[#8c909f] hover:text-[#adc6ff]'
          }`}
        >
          <span
            className="material-symbols-outlined text-[20px]"
            style={{ fontVariationSettings: isSimulateActive ? "'FILL' 1" : "'FILL' 0" }}
          >
            analytics
          </span>
          <span className="mt-0.5 text-[10px]">Simulate</span>
        </button>

        <button
          onClick={() => setView('board-members')}
          className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl text-xs transition-transform active:scale-90 cursor-pointer ${
            currentView === 'board-members'
              ? 'bg-[#4d8eff]/20 text-[#adc6ff] font-medium'
              : 'text-[#8c909f] hover:text-[#adc6ff]'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">smart_toy</span>
          <span className="mt-0.5 text-[10px]">Board</span>
        </button>

        <button
          onClick={() => setView('memory-bank')}
          className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl text-xs transition-transform active:scale-90 cursor-pointer ${
            currentView === 'memory-bank'
              ? 'bg-[#4d8eff]/20 text-[#adc6ff] font-medium'
              : 'text-[#8c909f] hover:text-[#adc6ff]'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">database</span>
          <span className="mt-0.5 text-[10px]">Memory</span>
        </button>

        <button
          onClick={() => setView('settings')}
          className={`flex flex-col items-center justify-center px-3 py-1 rounded-xl text-xs transition-transform active:scale-90 cursor-pointer ${
            currentView === 'settings'
              ? 'bg-[#4d8eff]/20 text-[#adc6ff] font-medium'
              : 'text-[#8c909f] hover:text-[#adc6ff]'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">settings</span>
          <span className="mt-0.5 text-[10px]">Settings</span>
        </button>
      </nav>
    </>
  );
};
