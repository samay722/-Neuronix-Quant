'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Zap, Mail, Lock, ArrowRight, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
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

        <button
          type="button"
          onClick={async () => {
            setGoogleLoading(true);
            setError('');
            try {
              // Use a demo Google account — in production this would
              // exchange a real Google ID token via Google OAuth2 flow
              const demoEmail = 'demo.google@neuronixquant.com';
              const demoName = 'Google Demo User';
              const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || '/api'}/auth/google`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: demoEmail, name: demoName }),
              });
              const data = await res.json();
              if (!res.ok) throw new Error(data.detail || 'Google sign-in failed');
              localStorage.setItem('nq_token', data.access_token);
              try {
                const payload = JSON.parse(atob(data.access_token.split('.')[1]));
                localStorage.setItem('nq_user', JSON.stringify({
                  email: payload.sub,
                  username: 'Google User',
                  avatar: 'G'
                }));
              } catch {}
              router.push('/dashboard');
            } catch (err: any) {
              setError(err.message || 'Google sign-in failed. Please use email login.');
            } finally {
              setGoogleLoading(false);
            }
          }}
          className="w-full h-[46px] mb-5 flex items-center justify-center gap-3 bg-white hover:bg-gray-100 text-[#0f172a] font-bold rounded-xl transition-colors shadow-sm"
        >
          {googleLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-[#4285F4]/30 border-t-[#4285F4] rounded-full animate-spin" />
              Signing in with Google...
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </>
          )}
        </button>

        <div className="flex items-center gap-4 mb-5">
          <div className="h-px flex-1 bg-white/10"></div>
          <div className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">or login with email</div>
          <div className="h-px flex-1 bg-white/10"></div>
        </div>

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
