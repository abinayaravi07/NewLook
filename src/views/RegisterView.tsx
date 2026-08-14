import React, { useState } from 'react';
import { ViewMode } from '../types';

interface RegisterViewProps {
  setView: (v: ViewMode) => void;
  onAuth: (token: string, user: any) => void;
}

export const RegisterView: React.FC<RegisterViewProps> = ({ setView, onAuth }) => {
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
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
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: fullName || company || email.split('@')[0], email, password }),
      });
      const data = await readJsonSafely(res);
      if (res.ok && data.token) {
        localStorage.setItem('token', data.token);
        onAuth(data.token, data.user);
        setView('step1-idea');
      } else {
        setError(data?.error || `Registration failed (${res.status})`);
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 lg:ml-[280px] pt-20 md:pt-24 pb-24 px-4 sm:px-6 md:px-8 max-w-md mx-auto w-full">
      <h2 className="text-2xl font-bold text-[#dfe2f3] mb-3">Create your NewLook account</h2>
      <p className="text-sm text-[#c2c6d6] mb-6">Register to save simulations and access live AI analysis.</p>

      <form onSubmit={handleSubmit} className="bg-[#0a0e1a] border border-[#424754]/40 p-6 rounded-xl">
        {error && <div className="text-sm text-[#ffb4b4] mb-3">{error}</div>}

        <label className="text-xs text-[#c2c6d6]">Full name</label>
        <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full p-3 mt-1 mb-3 rounded bg-[#171b28] text-[#dfe2f3]" placeholder="Jane Doe" />

        <label className="text-xs text-[#c2c6d6]">Company or role</label>
        <input value={company} onChange={(e) => setCompany(e.target.value)} className="w-full p-3 mt-1 mb-3 rounded bg-[#171b28] text-[#dfe2f3]" placeholder="Product Manager" />

        <label className="text-xs text-[#c2c6d6]">Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 mt-1 mb-3 rounded bg-[#171b28] text-[#dfe2f3]" placeholder="name@company.com" />

        <label className="text-xs text-[#c2c6d6]">Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 mt-1 mb-3 rounded bg-[#171b28] text-[#dfe2f3]" placeholder="Create a strong password" />

        <label className="text-xs text-[#c2c6d6]">Confirm Password</label>
        <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="w-full p-3 mt-1 mb-4 rounded bg-[#171b28] text-[#dfe2f3]" placeholder="Repeat your password" />

        <div className="flex items-center justify-between">
          <button type="submit" disabled={loading} className="bg-[#3B82F6] px-4 py-2 rounded text-white">{loading ? 'Creating...' : 'Create account'}</button>
          <button type="button" onClick={() => setView('login')} className="text-sm text-[#adc6ff]">Already have an account?</button>
        </div>
      </form>
    </div>
  );
};

export default RegisterView;
