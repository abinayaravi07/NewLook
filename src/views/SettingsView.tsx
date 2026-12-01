import React, { useEffect, useState } from 'react';
import { UserProfile } from '../types';

interface SettingsViewProps {
  currentUser?: UserProfile | null;
  isDemo?: boolean;
  authToken?: string | null;
  onLogout?: () => void;
  onUpdateUser?: (user: UserProfile) => void;
  customGeminiKey?: string;
  setCustomGeminiKey?: (key: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  isDemo = false,
  authToken,
  onLogout,
  onUpdateUser,
  customGeminiKey = '',
  setCustomGeminiKey,
}) => {
  const [health, setHealth] = useState<{
    status: string;
    aiEngine: string;
    model: string;
    storage: string;
  } | null>(null);
  const [name, setName] = useState(currentUser?.name || '');
  const [preferredModel, setPreferredModel] = useState(currentUser?.preferredModel || 'gemini-2.5-flash');
  const [apiKeyInput, setApiKeyInput] = useState(customGeminiKey);
  const [saveMessage, setSaveMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(currentUser?.name || '');
    if (currentUser?.preferredModel) setPreferredModel(currentUser.preferredModel);
  }, [currentUser?.name, currentUser?.preferredModel]);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setHealth(data))
      .catch(() => setHealth(null));
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage('');

    if (setCustomGeminiKey) {
      setCustomGeminiKey(apiKeyInput);
    }

    if (authToken && !isDemo) {
      try {
        const res = await fetch('/api/me', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ name, preferredModel }),
        });
        const data = await res.json();
        if (res.ok && data?.user && onUpdateUser) {
          onUpdateUser(data.user);
        }
      } catch {}
    }

    setSaving(false);
    setSaveMessage('Settings saved.');
  };

  const displayName = currentUser?.name || currentUser?.email || 'Strategy Lead';
  const activeEngineLabel =
    apiKeyInput.trim() || health?.aiEngine === 'gemini'
      ? `Live Gemini AI (${preferredModel})`
      : 'Built-in Heuristic Strategy Engine';

  return (
    <div className="flex-1 lg:ml-[280px] pt-20 md:pt-24 pb-24 px-4 sm:px-6 md:px-8 max-w-4xl mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#dfe2f3]">Platform Settings</h1>
        <p className="text-sm text-[#c2c6d6] mt-1">
          Inspect live backend status, configure AI model preferences, and manage your account.
        </p>
      </div>

      <div className="space-y-6">
        <div className="bg-[#0a0e1a] border border-[#424754]/40 rounded-xl p-6 shadow-md">
          <h3 className="font-bold text-base text-[#dfe2f3] mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#3B82F6]">memory</span>
            AI Model Engine & Backend Health
          </h3>
          <p className="text-xs text-[#c2c6d6] mb-4">
            NewLook runs Gemini AI server-side when `GEMINI_API_KEY` (or a session override key) is provided, and automatically uses its built-in multi-persona engine otherwise.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-[#171b28] p-4 rounded-lg border border-[#424754]/30 flex justify-between items-center">
              <div>
                <div className="font-mono text-xs text-[#adc6ff]">Active Engine</div>
                <div className="font-bold text-sm text-[#dfe2f3] mt-0.5">{activeEngineLabel}</div>
              </div>
              <span className="px-2.5 py-1 rounded bg-[#10B981]/20 text-[#10B981] font-mono text-xs">
                {health?.status === 'ok' ? 'Online' : 'Ready'}
              </span>
            </div>

            <div className="bg-[#171b28] p-4 rounded-lg border border-[#424754]/30 flex justify-between items-center">
              <div>
                <div className="font-mono text-xs text-[#adc6ff]">Persistence Layer</div>
                <div className="font-bold text-sm text-[#dfe2f3] mt-0.5">
                  {health?.storage === 'vercel-kv' ? 'Vercel KV (Redis)' : 'Local JSON Store'}
                </div>
              </div>
              <span className="px-2.5 py-1 rounded bg-[#3B82F6]/15 text-[#adc6ff] font-mono text-xs">
                {isDemo ? 'Session Only' : 'Persistent'}
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="bg-[#0a0e1a] border border-[#424754]/40 rounded-xl p-6 shadow-md space-y-4">
          <h3 className="font-bold text-base text-[#dfe2f3] flex items-center gap-2">
            <span className="material-symbols-outlined text-[#d0bcff]">tune</span>
            Workspace Preferences
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase text-[#c2c6d6] mb-1">Display Name</label>
              <input
                type="text"
                disabled={isDemo || !authToken}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={displayName}
                className="w-full bg-[#171b28] border border-[#424754]/60 rounded-lg p-2.5 text-sm text-[#dfe2f3] disabled:opacity-50 focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-[#c2c6d6] mb-1">Preferred Gemini Model</label>
              <select
                value={preferredModel}
                onChange={(e) => setPreferredModel(e.target.value)}
                className="w-full bg-[#171b28] border border-[#424754]/60 rounded-lg p-2.5 text-sm text-[#dfe2f3] focus:outline-none focus:border-[#3B82F6]"
              >
                <option value="gemini-2.5-flash">gemini-2.5-flash (Fastest)</option>
                <option value="gemini-2.5-pro">gemini-2.5-pro (Deep Reasoning)</option>
              </select>
            </div>
          </div>

          {setCustomGeminiKey && (
            <div>
              <label className="block text-xs font-mono uppercase text-[#c2c6d6] mb-1">
                Optional Personal Gemini API Key (Stored in Browser Only)
              </label>
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="AIza... (leave empty to use server configuration)"
                className="w-full bg-[#171b28] border border-[#424754]/60 rounded-lg p-2.5 text-sm text-[#dfe2f3] focus:outline-none focus:border-[#3B82F6]"
              />
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs font-mono text-[#10B981]">{saveMessage}</span>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-[#3B82F6] hover:bg-[#2563eb] text-white text-xs font-mono uppercase font-bold cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>
        </form>

        {currentUser && onLogout && (
          <div className="bg-[#0a0e1a] border border-[#424754]/40 rounded-xl p-6 shadow-md flex items-center justify-between">
            <div>
              <h3 className="font-bold text-base text-[#dfe2f3] flex items-center gap-2">
                <span className="material-symbols-outlined text-[#ff9b9b]">logout</span>
                Session Control
              </h3>
              <p className="text-xs text-[#8c909f] mt-1">Signed in as {currentUser.email}</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="bg-[#7c2d12] hover:bg-[#9a3b1b] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer"
            >
              {isDemo ? 'Exit Demo' : 'Log out'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
