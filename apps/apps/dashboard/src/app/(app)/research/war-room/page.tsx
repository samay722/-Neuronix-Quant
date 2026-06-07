'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { motion, AnimatePresence } from 'framer-motion';
import { Swords, TrendingUp, TrendingDown, Scale, Search, ShieldAlert, Cpu } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function WarRoomPage() {
  const [symbol, setSymbol] = useState('');
  const [loading, setLoading] = useState(false);
  const [debate, setDebate] = useState<any>(null);
  const [error, setError] = useState('');

  const handleDebate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol.trim()) return;

    setLoading(true);
    setError('');
    setDebate(null);

    try {
      const data = await api.get(`/war-room/debate/${symbol.toUpperCase()}`);
      setDebate(data);
    } catch (err: any) {
      setError(err.detail || err.message || 'Failed to initialize AI War Room');
    } finally {
      setLoading(false);
    }
  };

  const getVerdictGlow = (verdict: string) => {
    if (verdict === 'BUY') return 'shadow-[0_0_30px_rgba(16,185,129,0.3)] border-bull/40 bg-bull/10';
    if (verdict === 'SELL') return 'shadow-[0_0_30px_rgba(239,68,68,0.3)] border-bear/40 bg-bear/10';
    return 'shadow-[0_0_30px_rgba(245,158,11,0.3)] border-warn/40 bg-warn/10';
  };

  return (
    <div className="space-y-6 animate-fade-in h-full flex flex-col">
      <div className="flex items-start justify-between shrink-0">
        <div>
          <h1 className="text-[24px] font-extrabold text-white mb-2 flex items-center gap-3">
            <div className="w-10 h-10 bg-[rgba(14,165,233,0.15)] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(14,165,233,0.2)]">
              <Swords size={20} className="text-sky" />
            </div>
            Multi-Agent War Room
          </h1>
          <p className="text-[#94A3B8] text-[13px] font-mono">Simulated institutional investment committee. Llama-3 AI agents debate the Bull and Bear thesis.</p>
        </div>
      </div>

      <Card className="shrink-0">
        <CardBody className="p-4">
          <form onSubmit={handleDebate} className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B]" size={18} />
              <input
                type="text"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                placeholder="Enter stock ticker (e.g. AAPL, NVDA) to begin debate..."
                className="nq-input pl-12 h-[50px] text-[16px] w-full font-mono uppercase tracking-wider"
                disabled={loading}
              />
            </div>
            <button
              type="submit"
              disabled={loading || !symbol}
              className="px-8 h-[50px] grad-brand rounded-xl font-bold text-[14px] text-white shadow-[0_4px_20px_rgba(14,165,233,0.3)] hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:hover:translate-y-0 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Agents Synthesizing...
                </>
              ) : (
                <>
                  <Cpu size={18} />
                  Initiate Debate
                </>
              )}
            </button>
          </form>
          {error && (
            <div className="mt-4 p-3 bg-bear/10 border border-bear/20 text-bear text-[13px] rounded-lg flex items-center gap-2">
              <ShieldAlert size={16} /> {error}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Results Area */}
      {debate && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
          
          {/* The Bull Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col h-full"
          >
            <Card className="flex-1 border-t-4 border-t-bull flex flex-col" glowOnHover>
              <CardHeader 
                title={<><TrendingUp size={18} className="text-bull" /> The Bull Agent</>} 
                action={<Badge variant="bull" animated>ACTIVE</Badge>}
              />
              <CardBody className="flex-1 overflow-y-auto custom-scrollbar p-5 bg-[linear-gradient(180deg,rgba(16,185,129,0.03)_0%,transparent_100%)]">
                <div className="prose prose-invert prose-sm max-w-none text-text-2 font-ui leading-relaxed">
                  <ReactMarkdown>{debate.bull_thesis}</ReactMarkdown>
                </div>
              </CardBody>
            </Card>
          </motion.div>

          {/* The Bear Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col h-full"
          >
            <Card className="flex-1 border-t-4 border-t-bear flex flex-col" glowOnHover>
              <CardHeader 
                title={<><TrendingDown size={18} className="text-bear" /> The Bear Agent</>} 
                action={<Badge variant="bear" animated>ACTIVE</Badge>}
              />
              <CardBody className="flex-1 overflow-y-auto custom-scrollbar p-5 bg-[linear-gradient(180deg,rgba(239,68,68,0.03)_0%,transparent_100%)]">
                <div className="prose prose-invert prose-sm max-w-none text-text-2 font-ui leading-relaxed">
                  <ReactMarkdown>{debate.bear_thesis}</ReactMarkdown>
                </div>
              </CardBody>
            </Card>
          </motion.div>

          {/* The Judge Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col h-full"
          >
            <Card className={`flex-1 border-2 flex flex-col relative overflow-hidden transition-all duration-500 ${getVerdictGlow(debate.judge?.verdict)}`}>
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Scale size={120} />
              </div>
              <CardHeader 
                title={<><Scale size={18} className="text-white" /> The CIO / Judge</>} 
                action={<Badge variant="sky">FINAL VERDICT</Badge>}
                className="bg-black/20 border-b-white/10"
              />
              <CardBody className="flex-1 flex flex-col items-center justify-center p-8 text-center relative z-10">
                <h3 className="text-[14px] font-bold text-[#94A3B8] uppercase tracking-widest mb-4">Official Verdict</h3>
                
                <div className="text-[48px] font-black tracking-tighter mb-2 text-white drop-shadow-lg">
                  {debate.judge?.verdict}
                </div>
                
                <div className="inline-flex items-center gap-2 bg-black/40 px-4 py-2 rounded-full border border-white/10 mb-8">
                  <span className="text-[12px] text-[#94A3B8] uppercase tracking-wider">Confidence Score</span>
                  <span className="text-[16px] font-mono font-bold text-white">{debate.judge?.confidence_score}/100</span>
                </div>

                <div className="text-[15px] leading-relaxed text-white/90 italic border-l-4 border-white/20 pl-4 text-left">
                  "{debate.judge?.summary}"
                </div>
              </CardBody>
            </Card>
          </motion.div>

        </div>
      )}

      {!debate && !loading && (
        <div className="flex-1 flex flex-col items-center justify-center opacity-30 pointer-events-none">
          <Swords size={64} className="text-sky mb-4" />
          <h2 className="text-[20px] font-bold text-white mb-2">Awaiting Target Selection</h2>
          <p className="text-[14px] text-[#94A3B8]">Input a ticker above to initiate the multi-agent debate sequence.</p>
        </div>
      )}
    </div>
  );
}
