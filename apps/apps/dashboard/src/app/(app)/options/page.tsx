'use client';

import React, { useState, useEffect } from 'react';
import { Waves, TrendingUp, TrendingDown, RefreshCw, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface FlowItem {
  time: string;
  ticker: string;
  type: 'SWEEP' | 'BLOCK' | 'UNUSUAL';
  opt_type: 'CALL' | 'PUT';
  strike: string;
  exp: string;
  premium: string;
  volume: number;
  open_interest: number;
  sentiment: 'bull' | 'bear';
  iv: number;
}

export default function OptionsFlowPage() {
  const [flow, setFlow] = useState<FlowItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const fetchFlow = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || '/api'}/options/flow`);
      if (!res.ok) throw new Error(`API returned ${res.status}`);
      const json = await res.json();
      setFlow(json.data || []);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err: any) {
      setError(err.message || 'Failed to fetch options flow.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlow();
    // Auto-refresh every 60 seconds
    const interval = setInterval(fetchFlow, 60000);
    return () => clearInterval(interval);
  }, []);

  const getBadgeVariant = (type: string) => {
    if (type === 'SWEEP') return 'sky';
    if (type === 'BLOCK') return 'warn';
    return 'gray';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[24px] font-extrabold text-white mb-2 flex items-center gap-3">
            <div className="w-10 h-10 bg-[rgba(14,165,233,0.15)] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(14,165,233,0.2)]">
              <Waves size={20} className="text-[#0EA5E9]" />
            </div>
            Institutional Options Flow
          </h1>
          <p className="text-[#94A3B8] text-[13px] font-mono">
            Live unusual options activity from Yahoo Finance — Sweeps, Blocks &amp; High-Volume Calls/Puts
          </p>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="text-[11px] font-mono text-[#64748B]">Updated: {lastUpdated}</span>
          )}
          <button
            onClick={fetchFlow}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[13px] font-bold text-white transition-colors disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <Badge variant="sky" animated>LIVE DATA</Badge>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-bear/10 border border-bear/30 text-bear font-mono text-[13px]">
          ⚠ {error} — Ensure the Python API server is running at localhost:8000
        </div>
      )}

      <Card className="p-0 overflow-hidden border-white/10">
        {loading && flow.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 size={32} className="text-sky animate-spin" />
            <div className="text-[#94A3B8] font-mono text-[13px]">
              Scanning options chains for AAPL, TSLA, NVDA, SPY, QQQ...
            </div>
            <div className="text-[#64748B] text-[11px]">This may take 10-20 seconds on first load</div>
          </div>
        ) : flow.length === 0 && !loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Waves size={32} className="text-[#64748B]" />
            <div className="text-white font-bold">No unusual flow detected</div>
            <div className="text-[#94A3B8] text-[13px]">Markets may be closed or volume is low</div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 text-[11px] font-mono text-[#94A3B8] uppercase tracking-wider">
                  <th className="px-5 py-4">Time</th>
                  <th className="px-5 py-4">Ticker</th>
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4">Type</th>
                  <th className="px-5 py-4">Strike / Exp</th>
                  <th className="px-5 py-4 text-right">Volume</th>
                  <th className="px-5 py-4 text-right">OI</th>
                  <th className="px-5 py-4 text-right">IV%</th>
                  <th className="px-5 py-4 text-right">Premium</th>
                  <th className="px-5 py-4 text-center">Side</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {flow.map((item, i) => (
                  <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3 text-[12px] font-mono text-[#64748B]">{item.time}</td>
                    <td className="px-5 py-3">
                      <span className={`font-black text-[14px] ${item.sentiment === 'bull' ? 'text-bull' : 'text-bear'}`}>
                        {item.ticker}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant={getBadgeVariant(item.type) as any}>{item.type}</Badge>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`font-bold text-[13px] ${item.opt_type === 'CALL' ? 'text-bull' : 'text-bear'}`}>
                        {item.opt_type}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="text-white text-[13px] font-bold">{item.strike}</div>
                      <div className="text-[#64748B] text-[11px] font-mono">{item.exp}</div>
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-white text-[13px]">
                      {item.volume.toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-[#94A3B8] text-[12px]">
                      {item.open_interest.toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-[#94A3B8] text-[12px]">
                      {item.iv}%
                    </td>
                    <td className="px-5 py-3 text-right">
                      <span className="font-mono font-bold text-[14px] text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">
                        {item.premium}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto ${
                        item.sentiment === 'bull' ? 'bg-bull/10 text-bull' : 'bg-bear/10 text-bear'
                      }`}>
                        {item.sentiment === 'bull' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="text-[11px] font-mono text-[#475569] flex items-center gap-2">
        <span className="w-2 h-2 bg-bull rounded-full animate-pulse inline-block"></span>
        Data sourced from Yahoo Finance via yfinance. Auto-refreshes every 60 seconds. Options data may be delayed up to 15 minutes.
      </div>
    </div>
  );
}
