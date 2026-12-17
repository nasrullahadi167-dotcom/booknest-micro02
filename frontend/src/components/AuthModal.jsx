import React, { useState } from 'react';
import { ShieldCheck, X, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, loginDemo, loading, error } = useAuth();
  const [name, setName] = useState('Anas Mahasiswa');
  const [email, setEmail] = useState('anas@booknest.id');

  if (!authModalOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    await loginDemo({ name, email });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-navy-900 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gold-500/20 text-gold-400">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg">Demo Login (JWT HS256)</h2>
              <p className="text-xs text-slate-300">Autentikasi untuk Order & Payment Service</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 flex gap-2.5">
            <ShieldCheck className="w-4 h-4 text-navy-700 shrink-0 mt-0.5" />
            <p>
              Endpoint <code className="font-mono text-navy-900">POST /api/auth/demo-login</code> pada
              API Gateway menerbitkan token JWT <strong>HS256</strong> yang diverifikasi secara mandiri
              oleh <strong>Order Service</strong> dan <strong>Payment Service</strong>.
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Nama Pengguna</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-700 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Email Demo</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-navy-700 text-sm"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gold-500 hover:bg-gold-600 text-navy-950 font-bold text-sm transition-colors disabled:opacity-60"
          >
            {loading ? 'Menerbitkan Token JWT...' : 'Masuk & Dapatkan Token JWT'}
          </button>
        </form>
      </div>
    </div>
  );
}
