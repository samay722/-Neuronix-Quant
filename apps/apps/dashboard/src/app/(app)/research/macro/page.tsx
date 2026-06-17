'use client';

import React, { useEffect, useState } from 'react';
import { Globe, TrendingUp, TrendingDown, Brain, Loader2, RefreshCw } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface Indicator {
  name: string;
  symbol: string;
  value: number | null;
  change_pct: number | null;
  unit: string;
  desc: string;
  trend: string;
}

export default function MacroDashboardPage() {
  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [aiImpact, setAiImpact] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');

  const fetchMacro = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || '/api'}/macro/indicators`);
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const json = await res.json();
      setIndicators(json.indicators || []);
      setAiImpact(json.ai_portfolio_impact || '');
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMacro(); }, []);

  const getIndicatorColor = (name: string, trend: string) => {
    // VIX — high is bad
    if (name.includes('VIX')) return trend === 'up' ? 'text-bear' : 'text-bull';
    return trend === 'up' ? 'text-bull' : 'text-bear';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[24px] font-extrabold text-white mb-2 flex items-center gap-3">
            <div className="w-10 h-10 bg-[rgba(245,158,11,0.15)] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.2)]">
              <Globe size={20} className="text-warn" />
            </div>
            Macro Economic Dashboard
          </h1>
          <p className="text-[#94A3B8] text-[13px] font-mono">Live CPI, Rates, Yields, VIX, DXY & AI Portfolio Impact Analysis</p>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdated && <span className="text-[11px] font-mono text-[#64748B]">Updated: {lastUpdated}</span>}
          <button onClick={fetchMacro} disabled={loading}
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

      {loading && indicators.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 size={36} className="text-warn animate-spin" />
          <div className="text-[#94A3B8] font-mono text-[13px]">Fetching live macro indicators...</div>
        </div>
      ) : (
        <>
          {/* AI Portfolio Impact */}
          {aiImpact && (
            <Card className="bg-gradient-to-r from-sky/5 via-transparent to-transparent border-sky/20 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-sky/10 flex items-center justify-center text-sky shrink-0 mt-1">
                <Brain size={20} />
              </div>
              <div>
                <div className="text-[11px] font-bold text-sky uppercase tracking-widest mb-2">
                  AI · How does this affect your portfolio?
                </div>
                <p className="text-white text-[14px] leading-relaxed font-medium">{aiImpact}</p>
              </div>
            </Card>
          )}

          {/* Indicators Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {indicators.map((ind) => {
              const color = getIndicatorColor(ind.name, ind.trend);
              return (
                <Card key={ind.symbol} glowOnHover className="group cursor-default">
                  <div className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-3">{ind.name}</div>
                  {ind.value !== null ? (
                    <>
                      <div className="text-[26px] font-black text-white mb-1">
                        {ind.unit === '$' && '$'}{ind.value?.toLocaleString(undefined, { maximumFractionDigits: 2 })}{ind.unit === '%' && '%'}
                        {ind.unit === 'pts' && <span className="text-[13px] text-[#64748B] ml-1">pts</span>}
                      </div>
                      <div className={`flex items-center gap-1 text-[12px] font-bold ${color}`}>
                        {(ind.change_pct ?? 0) >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {(ind.change_pct ?? 0) >= 0 ? '+' : ''}{ind.change_pct?.toFixed(3)}% today
                      </div>
                    </>
                  ) : (
                    <div className="text-[#475569] text-[13px] font-mono">Unavailable</div>
                  )}
                  <div className="text-[11px] text-[#475569] mt-3 font-mono">{ind.desc}</div>
                </Card>
              );
            })}
          </div>

          <div className="text-[11px] font-mono text-[#475569] flex items-center gap-2">
            <span className="w-2 h-2 bg-warn rounded-full animate-pulse inline-block"></span>
            Data sourced from Yahoo Finance. May be delayed up to 15 minutes during market hours.
          </div>
        </>
      )}
    </div>
  );
}
