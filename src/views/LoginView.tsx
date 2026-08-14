import React, { useState } from 'react';
import { ViewMode } from '../types';

interface LoginViewProps {
  setView: (v: ViewMode) => void;
  onAuth: (token: string, user: any) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ setView, onAuth }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const readJsonSafely = async (response: Response) => {
    const text = await response.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return { error: text };
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await readJsonSafely(res);
      if (res.ok && data.token) {
        localStorage.setItem('token', data.token);
        onAuth(data.token, data.user);
        setView('step1-idea');
      } else {
        setError(data?.error || `Login failed (${res.status})`);
      }
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 lg:ml-[280px] pt-20 md:pt-24 pb-24 px-4 sm:px-6 md:px-8 max-w-md mx-auto w-full">
      <div className="mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1c2438] border border-[#3B82F6]/30 text-[11px] uppercase tracking-[0.2em] text-[#adc6ff]">
          Welcome back
        </div>
        <h2 className="text-2xl font-bold text-[#dfe2f3] mt-4 mb-2">Sign in to NewLook</h2>
        <p className="text-sm text-[#c2c6d6]">Access your board, saved simulations, and live strategic feedback.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-[#0a0e1a] border border-[#424754]/40 p-6 rounded-xl shadow-[0_0_20px_rgba(59,130,246,0.08)]">
        {error && <div className="text-sm text-[#ffb4b4] mb-3">{error}</div>}

        <label className="text-xs text-[#c2c6d6]">Email address</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 mt-1 mb-3 rounded bg-[#171b28] text-[#dfe2f3] border border-[#2e3648] focus:outline-none focus:border-[#3B82F6]" placeholder="name@company.com" />

        <label className="text-xs text-[#c2c6d6]">Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 mt-1 mb-4 rounded bg-[#171b28] text-[#dfe2f3] border border-[#2e3648] focus:outline-none focus:border-[#3B82F6]" placeholder="Enter your password" />

        <div className="flex items-center justify-between gap-3">
          <button type="submit" disabled={loading} className="bg-[#3B82F6] hover:bg-[#2563eb] text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-60">
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
          <button type="button" onClick={() => setView('register')} className="text-sm text-[#adc6ff] hover:text-white">Create account</button>
        </div>
      </form>
    </div>
  );
};

export default LoginView;
