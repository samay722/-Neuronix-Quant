'use client';

import React, { useEffect, useState } from 'react';
import { CalendarDays, TrendingUp, TrendingDown, Brain, Loader2, RefreshCw, ChevronUp, ChevronDown } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface EarningsItem {
  symbol: string;
  name: string;
  earnings_date: string;
  price: number | null;
  change_pct: number | null;
  sector: string;
  ai: {
    expected_move_pct: number;
    beat_probability: number;
    miss_probability: number;
    sentiment: string;
    key_metric: string;
  };
}

export default function EarningsPage() {
  const [earnings, setEarnings] = useState<EarningsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');

  const fetchEarnings = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || '/api'}/earnings/calendar`);
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const json = await res.json();
      setEarnings(json.data || []);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEarnings(); }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[24px] font-extrabold text-white mb-2 flex items-center gap-3">
            <div className="w-10 h-10 bg-[rgba(139,92,246,0.15)] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.2)]">
              <CalendarDays size={20} className="text-purple" />
            </div>
            AI Earnings Calendar
          </h1>
          <p className="text-[#94A3B8] text-[13px] font-mono">Upcoming earnings with AI-generated expected moves & beat/miss probabilities</p>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdated && <span className="text-[11px] font-mono text-[#64748B]">Updated: {lastUpdated}</span>}
          <button onClick={fetchEarnings} disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[13px] font-bold text-white transition-colors disabled:opacity-50">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-bear/10 border border-bear/30 text-bear font-mono text-[13px]">
          ⚠ {error}
        </div>
      )}

      {loading && earnings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 size={36} className="text-purple animate-spin" />
          <div className="text-[#94A3B8] font-mono text-[13px]">AI scanning upcoming earnings...</div>
          <div className="text-[#64748B] text-[11px]">Fetching calendar + running AI analysis — may take 20-30 seconds</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {earnings.map((item) => (
            <Card key={item.symbol} glowOnHover className="group hover:border-purple/30 transition-colors">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[18px] font-black text-white">{item.symbol}</span>
                    <Badge variant={
                      item.ai.sentiment === 'Bullish' ? 'bull' :
                      item.ai.sentiment === 'Bearish' ? 'warn' : 'sky'
                    }>{item.ai.sentiment}</Badge>
                  </div>
                  <div className="text-[12px] text-[#94A3B8] truncate max-w-[160px]">{item.name}</div>
                </div>
                <div className="text-right">
                  {item.price && <div className="text-white font-mono font-bold text-[14px]">${item.price}</div>}
                  {item.change_pct !== null && (
                    <div className={`text-[12px] font-bold ${(item.change_pct ?? 0) >= 0 ? 'text-bull' : 'text-bear'}`}>
                      {(item.change_pct ?? 0) >= 0 ? '▲' : '▼'} {Math.abs(item.change_pct ?? 0).toFixed(2)}%
                    </div>
                  )}
                </div>
              </div>

              {/* Earnings Date */}
              <div className="flex items-center gap-2 text-[12px] font-mono text-[#64748B] mb-4 bg-white/5 rounded-lg px-3 py-2">
                <CalendarDays size={13} />
                Reports: <span className="text-white font-bold ml-1">{item.earnings_date}</span>
              </div>

              {/* AI Expected Move */}
              <div className="mb-4">
                <div className="flex justify-between text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-2">
                  <span className="flex items-center gap-1"><Brain size={12} /> Expected Move</span>
                  <span className="text-warn text-[14px] font-black">±{item.ai.expected_move_pct}%</span>
                </div>
              </div>

              {/* Beat / Miss Bars */}
              <div className="space-y-2 mb-4">
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="flex items-center gap-1 text-bull font-bold"><ChevronUp size={12}/> Beat</span>
                    <span className="text-bull font-bold">{item.ai.beat_probability}%</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-bull rounded-full transition-all duration-700"
                      style={{ width: `${item.ai.beat_probability}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="flex items-center gap-1 text-bear font-bold"><ChevronDown size={12}/> Miss</span>
                    <span className="text-bear font-bold">{item.ai.miss_probability}%</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-bear rounded-full transition-all duration-700"
                      style={{ width: `${item.ai.miss_probability}%` }} />
                  </div>
                </div>
              </div>

              {/* Key Metric */}
              <div className="text-[11px] text-[#64748B] font-mono flex items-center gap-2 border-t border-white/5 pt-3">
                <span className="text-sky">▶</span> Watch: <span className="text-white font-bold">{item.ai.key_metric}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {!loading && earnings.length > 0 && (
        <div className="text-[11px] font-mono text-[#475569] flex items-center gap-2">
          <span className="w-2 h-2 bg-purple rounded-full animate-pulse inline-block"></span>
          Earnings dates from Yahoo Finance. AI predictions are probabilistic estimates, not financial advice.
        </div>
      )}
    </div>
  );
}
