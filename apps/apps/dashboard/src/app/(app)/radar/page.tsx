'use client';

import React, { useEffect, useState } from 'react';
import { Zap, TrendingUp, TrendingDown, Brain, RefreshCw, Loader2, AlertTriangle, Target, Lightbulb, Activity } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface RadarData {
  date: string;
  timestamp: string;
  overview: { indices: any[] };
  movers: { gainers: any[]; losers: any[] };
  sectors: any[];
  ai: {
    headline: string;
    market_tone: string;
    key_insight: string;
    opportunity: string;
    risk: string;
    ai_prediction: string;
  };
}

const TONE_COLORS: Record<string, string> = {
  Bullish: 'text-bull',
  Bearish: 'text-bear',
  Mixed: 'text-warn',
  Cautious: 'text-warn',
};

export default function RadarPage() {
  const [data, setData] = useState<RadarData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBriefing = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || '/api'}/radar/briefing`);
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const json = await res.json();
      setData(json.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBriefing(); }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[24px] font-extrabold text-white mb-2 flex items-center gap-3">
            <div className="w-10 h-10 bg-[rgba(14,165,233,0.15)] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(14,165,233,0.2)]">
              <Zap size={20} className="text-sky" fill="currentColor" />
            </div>
            AI Market Radar
          </h1>
          {data && <p className="text-[#94A3B8] text-[13px] font-mono">{data.date}</p>}
        </div>
        <button onClick={fetchBriefing} disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[13px] font-bold text-white transition-colors disabled:opacity-50">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-bear/10 border border-bear/30 text-bear font-mono text-[13px]">
          ⚠ {error} — Ensure the Python API server is running at localhost:8000
        </div>
      )}

      {loading && !data ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 size={36} className="text-sky animate-spin" />
          <div className="text-[#94A3B8] font-mono text-[13px]">Generating AI Market Briefing...</div>
        </div>
      ) : data ? (
        <>
          {/* AI Headline */}
          <Card glowOnHover className="bg-gradient-to-r from-sky/5 via-transparent to-transparent border-sky/20">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-sky/10 flex items-center justify-center text-sky shrink-0">
                <Brain size={24} />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-[11px] font-bold text-sky uppercase tracking-widest">Neuronix AI Briefing</span>
                  <Badge variant={data.ai.market_tone === 'Bullish' ? 'bull' : data.ai.market_tone === 'Bearish' ? 'warn' : 'sky'}>
                    {data.ai.market_tone}
                  </Badge>
                </div>
                <p className="text-white font-bold text-[16px] leading-relaxed">{data.ai.headline}</p>
              </div>
            </div>
          </Card>

          {/* AI Insights Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-bold text-sky uppercase tracking-wider mb-1">
                <Lightbulb size={14} /> Key Insight
              </div>
              <p className="text-white text-[13px] leading-relaxed">{data.ai.key_insight}</p>
            </Card>
            <Card className="space-y-2 border-bull/20">
              <div className="flex items-center gap-2 text-[11px] font-bold text-bull uppercase tracking-wider mb-1">
                <Target size={14} /> Opportunity
              </div>
              <p className="text-white text-[13px] leading-relaxed">{data.ai.opportunity}</p>
            </Card>
            <Card className="space-y-2 border-warn/20">
              <div className="flex items-center gap-2 text-[11px] font-bold text-warn uppercase tracking-wider mb-1">
                <AlertTriangle size={14} /> Risk to Watch
              </div>
              <p className="text-white text-[13px] leading-relaxed">{data.ai.risk}</p>
            </Card>
          </div>

          {/* AI Prediction */}
          <Card className="bg-[rgba(139,92,246,0.05)] border-purple/20 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-purple/10 flex items-center justify-center text-purple shrink-0">
              <Activity size={20} />
            </div>
            <div>
              <div className="text-[11px] font-bold text-purple uppercase tracking-widest mb-1">AI Session Prediction</div>
              <p className="text-white font-semibold text-[14px]">{data.ai.ai_prediction}</p>
            </div>
          </Card>

          {/* Market Indices */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {data.overview.indices.map((idx) => (
              <Card key={idx.symbol} className="text-center py-4">
                <div className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-2">{idx.name}</div>
                <div className="text-[18px] font-black text-white">{idx.value.toLocaleString()}</div>
                <div className={`text-[12px] font-bold mt-1 flex items-center justify-center gap-1 ${idx.change_pct >= 0 ? 'text-bull' : 'text-bear'}`}>
                  {idx.change_pct >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {Math.abs(idx.change_pct).toFixed(2)}%
                </div>
              </Card>
            ))}
          </div>

          {/* Top Movers + Sector Rotation */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Gainers */}
            <Card>
              <h3 className="text-[13px] font-bold text-bull uppercase tracking-wider flex items-center gap-2 mb-4">
                <TrendingUp size={16} /> Top Gainers
              </h3>
              <div className="space-y-3">
                {data.movers.gainers.slice(0, 5).map((m) => (
                  <div key={m.symbol} className="flex items-center justify-between">
                    <span className="font-bold text-white text-[13px]">{m.symbol}</span>
                    <div className="text-right">
                      <div className="text-white text-[13px] font-mono">${m.price}</div>
                      <div className="text-bull text-[11px] font-bold">+{m.change_pct}%</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Losers */}
            <Card>
              <h3 className="text-[13px] font-bold text-bear uppercase tracking-wider flex items-center gap-2 mb-4">
                <TrendingDown size={16} /> Top Losers
              </h3>
              <div className="space-y-3">
                {data.movers.losers.slice(0, 5).map((m) => (
                  <div key={m.symbol} className="flex items-center justify-between">
                    <span className="font-bold text-white text-[13px]">{m.symbol}</span>
                    <div className="text-right">
                      <div className="text-white text-[13px] font-mono">${m.price}</div>
                      <div className="text-bear text-[11px] font-bold">{m.change_pct}%</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Sector Rotation */}
            <Card>
              <h3 className="text-[13px] font-bold text-white uppercase tracking-wider mb-4">Sector Rotation</h3>
              <div className="space-y-2">
                {data.sectors.slice(0, 7).map((s) => (
                  <div key={s.sector} className="flex items-center justify-between">
                    <span className="text-[#94A3B8] text-[12px] truncate">{s.sector}</span>
                    <div className={`flex items-center gap-1 text-[12px] font-bold ${s.trend === 'up' ? 'text-bull' : 'text-bear'}`}>
                      {s.trend === 'up' ? '▲' : '▼'} {Math.abs(s.day_change_pct).toFixed(2)}%
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
