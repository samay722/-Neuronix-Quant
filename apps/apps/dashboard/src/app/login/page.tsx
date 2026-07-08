'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Zap, Mail, Lock, ArrowRight, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const form = new URLSearchParams();
    form.append('username', email);
    form.append('password', password);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || '/api'}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form,
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || 'Authentication failed. Verify credentials.');
      }

      localStorage.setItem('nq_token', data.access_token);
      
      try {
        const payload = JSON.parse(atob(data.access_token.split('.')[1]));
        localStorage.setItem('nq_user', JSON.stringify({ email: payload.sub }));
      } catch {}

      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-bg-base z-[1000] overflow-hidden">
      {/* Background ambient orbs */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-sky/20 rounded-full blur-[100px] animate-orb-float"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple/10 rounded-full blur-[120px] animate-orb-float delay-1000"></div>
      
      {/* Terminal grid lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:40px_40px]"></div>

      <div className="w-[440px] relative z-10 glass rounded-[24px] p-10 shadow-[0_24px_80px_rgba(0,0,0,0.8)] border-t-[rgba(255,255,255,0.15)] animate-slide-up">
        
        <div className="text-center mb-8 relative">
          <div className="w-16 h-16 rounded-2xl grad-brand flex items-center justify-center mx-auto mb-5 shadow-[0_0_30px_rgba(14,165,233,0.4)] relative">
            <Zap className="text-white" size={32} fill="white" />
            <div className="absolute inset-0 bg-white/20 rounded-2xl animate-glow-pulse"></div>
          </div>
          <h1 className="text-[26px] font-bold text-grad-brand tracking-tight">
            Neuronix Quant
          </h1>
          <p className="text-[#64748B] text-[13px] mt-1.5 font-mono tracking-widest uppercase">
            Terminal Access
          </p>
        </div>

        <div className="flex bg-bg-overlay border border-white/5 rounded-xl p-1 mb-8">
          <button className="flex-1 py-2 text-center rounded-lg text-[13px] font-semibold bg-white/10 text-white shadow-sm border border-white/10">
            Login
          </button>
          <button
            onClick={() => router.push('/register')}
            className="flex-1 py-2 text-center rounded-lg text-[13px] font-medium text-[#64748B] hover:text-white transition-colors"
          >
            Request Access
          </button>
        </div>

        {error && (
          <div className="bg-bear-dim border border-bear/30 text-bear px-4 py-3 rounded-xl text-[13px] mb-6 flex items-start gap-3 animate-fade-in">
            <ShieldCheck className="shrink-0 mt-0.5" size={16} />
            <span className="leading-snug">{error}</span>
          </div>
        )}



        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-[11px] font-bold text-[#64748B] mb-2 uppercase tracking-wider">
              Secure ID / Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#475569]" size={18} />
              <input
                type="email"
                placeholder="analyst@fund.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="nq-input pl-11 h-[46px]"
              />
            </div>
          </div>
          
          <div>
            <div className="flex justify-between mb-2">
              <label className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                Passkey
              </label>
              <a href="#" className="text-[11px] text-sky hover:text-white transition-colors">Recover</a>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#475569]" size={18} />
              <input
                type="password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="nq-input pl-11 h-[46px] font-mono tracking-widest text-[16px]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-[48px] mt-4 flex items-center justify-center gap-2 grad-brand border-none rounded-xl text-white font-semibold text-[14px] shadow-[0_4px_24px_rgba(14,165,233,0.4)] hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(14,165,233,0.5)] active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Authenticating...
              </>
            ) : (
              <>
                Initialize Session
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
        
        <div className="mt-8 text-center border-t border-white/5 pt-6">
          <p className="text-[11px] text-[#475569] font-mono flex items-center justify-center gap-2">
            <ShieldCheck size={14} /> End-to-end encrypted connection
          </p>
        </div>
      </div>
    </div>
  );
}
