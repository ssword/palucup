'use client';

import { useState, useEffect } from 'react';

const PASS = process.env.NEXT_PUBLIC_AUTH_PASS;

export default function AuthGate({ children }) {
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (sessionStorage.getItem('isAuth') === 'true') {
      setAuthed(true);
    }
    setChecking(false);
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    if (input === PASS) {
      sessionStorage.setItem('isAuth', 'true');
      setAuthed(true);
    } else {
      setError('暗号错误，无法进入');
      setInput('');
    }
  }

  if (checking) return null;

  if (!authed) {
    return (
      <div className="fixed inset-0 z-[200] bg-[#050506] flex items-center justify-center">
        <form onSubmit={handleSubmit} className="text-center">
          <h1 className="text-3xl font-black text-yellow-500 italic mb-8 tracking-tight">帕鲁杯管理中心</h1>
          <input
            type="password"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="请输入管理暗号"
            autoFocus
            className="block w-72 mx-auto bg-white/5 border border-white/10 rounded-xl px-6 py-3 text-white text-center font-bold text-lg focus:outline-none focus:border-yellow-500 transition-colors"
          />
          {error && <p className="text-red-400 text-sm font-bold mt-3">{error}</p>}
          <button
            type="submit"
            className="mt-6 px-10 py-3 bg-yellow-500 text-black font-black rounded-xl text-sm uppercase tracking-wider hover:bg-yellow-400 transition-colors"
          >
            进入系统
          </button>
        </form>
      </div>
    );
  }

  return <>{children}</>;
}
