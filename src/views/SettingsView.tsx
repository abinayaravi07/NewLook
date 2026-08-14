import React from 'react';

interface SettingsViewProps {
  currentUser?: {
    name?: string;
    email?: string;
  } | null;
  onLogout?: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ currentUser, onLogout }) => {
  const displayName = currentUser?.name || currentUser?.email || 'Strategy Lead';
  return (
    <div className="flex-1 lg:ml-[280px] pt-20 md:pt-24 pb-24 px-4 sm:px-6 md:px-8 max-w-4xl mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#dfe2f3]">Platform Settings</h1>
        <p className="text-sm text-[#c2c6d6] mt-1">
          Configure model parameters, review options, and environment variables.
        </p>
      </div>

      <div className="space-y-6">
        {/* Model Configuration */}
        <div className="bg-[#0a0e1a] border border-[#424754]/40 rounded-xl p-6 shadow-md">
          <h3 className="font-bold text-base text-[#dfe2f3] mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#3B82F6]">memory</span>
            AI Model Engine
          </h3>
          <p className="text-xs text-[#c2c6d6] mb-4">
            NewLook utilizes Google Gemini models server-side for high-fidelity multi-persona reviews.
          </p>

          <div className="bg-[#171b28] p-4 rounded-lg border border-[#424754]/30 flex justify-between items-center">
            <div>
              <div className="font-mono text-xs text-[#adc6ff]">Active Model</div>
              <div className="font-bold text-sm text-[#dfe2f3]">gemini-3.6-flash</div>
            </div>
            <span className="px-2.5 py-1 rounded bg-[#10B981]/20 text-[#10B981] font-mono text-xs">
              Operational
            </span>
          </div>
        </div>

        {/* Enterprise Tier Info */}
        <div className="bg-[#0a0e1a] border border-[#424754]/40 rounded-xl p-6 shadow-md">
          <h3 className="font-bold text-base text-[#dfe2f3] mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#d0bcff]">workspace_premium</span>
            Subscription Tier
          </h3>
          <p className="text-xs text-[#c2c6d6] mb-4">
            Enterprise Tier with unlimited persona simulations, custom prompt overrides, and automated executive export support.
          </p>

          <div className="flex justify-between items-center text-xs font-mono text-[#8c909f]">
            <span>Account: {displayName}</span>
            <span className="text-[#3B82F6]">Manage Billing</span>
          </div>
        </div>

        {currentUser && onLogout && (
          <div className="bg-[#0a0e1a] border border-[#424754]/40 rounded-xl p-6 shadow-md">
            <h3 className="font-bold text-base text-[#dfe2f3] mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-[#ff9b9b]">logout</span>
              Account Actions
            </h3>
            <button
              type="button"
              onClick={onLogout}
              className="bg-[#7c2d12] hover:bg-[#9a3b1b] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Log out
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
