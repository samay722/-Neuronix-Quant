'use client';

import React, { useEffect, useState } from 'react';
import { Zap, TrendingUp, TrendingDown, Brain, Loader2, RefreshCw, AlertTriangle, Shield } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface EventItem {
  name: string;
  date: string;
  type: string;
  importance: 'Critical' | 'High' | 'Medium';
  ai: {
    market_impact: string;
    equity_impact: string;
    bond_impact: string;
    sectors_at_risk: string[];
    sectors_benefiting: string[];
    expected_volatility: string;
    key_insight: string;
  };
}

const IMPORTANCE_STYLES: Record<string, string> = {
  Critical: 'border-warn/40 bg-warn/5',
  High: 'border-sky/30 bg-sky/5',
  Medium: 'border-white/10',
};

const VOLATILITY_COLORS: Record<string, string> = {
  Low: 'text-bull',
  Medium: 'text-sky',
  High: 'text-warn',
  Extreme: 'text-bear',
};

const IMPACT_BADGE: Record<string, any> = {
  Bullish: 'bull',
  Bearish: 'warn',
  Neutral: 'sky',
  Mixed: 'gray',
};

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEvents = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || '/api'}/events/calendar`);
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const json = await res.json();
      setEvents(json.data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEvents(); }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[24px] font-extrabold text-white mb-2 flex items-center gap-3">
            <div className="w-10 h-10 bg-[rgba(245,158,11,0.15)] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.2)]">
              <Zap size={20} className="text-warn" />
            </div>
            Event Impact Engine
          </h1>
          <p className="text-[#94A3B8] text-[13px] font-mono">
            AI predicts market impact of Fed meetings, CPI releases, elections, and more
          </p>
        </div>
        <button onClick={fetchEvents} disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[13px] font-bold text-white transition-colors disabled:opacity-50">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {error && <div className="p-4 rounded-lg bg-bear/10 border border-bear/30 text-bear text-[13px] font-mono">⚠ {error}</div>}

      {loading && events.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 size={36} className="text-warn animate-spin" />
          <div className="text-[#94A3B8] font-mono text-[13px]">AI analyzing upcoming market events...</div>
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((event, i) => (
            <Card key={i} className={`border ${IMPORTANCE_STYLES[event.importance]} transition-all hover:shadow-lg`}>
              <div className="flex flex-col md:flex-row md:items-start gap-6">
                {/* Event Header */}
                <div className="md:w-64 shrink-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant={event.importance === 'Critical' ? 'warn' : event.importance === 'High' ? 'sky' : 'gray'}>
                      {event.importance}
                    </Badge>
                    <Badge variant={IMPACT_BADGE[event.ai.market_impact] || 'gray'}>
                      {event.ai.market_impact}
                    </Badge>
                  </div>
                  <h3 className="text-white font-bold text-[16px] mb-1">{event.name}</h3>
                  <div className="text-[#94A3B8] text-[12px] font-mono mb-1">{event.date}</div>
                  <div className="text-[#64748B] text-[11px] uppercase tracking-wider">{event.type}</div>

                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Volatility:</span>
                    <span className={`text-[12px] font-bold ${VOLATILITY_COLORS[event.ai.expected_volatility]}`}>
                      {event.ai.expected_volatility}
                    </span>
                  </div>
                </div>

                {/* AI Analysis */}
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="text-[11px] font-bold text-sky uppercase tracking-wider mb-1.5">Equity Markets</div>
                    <p className="text-[#CBD5E1] text-[13px] leading-relaxed">{event.ai.equity_impact}</p>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-warn uppercase tracking-wider mb-1.5">Bond Markets</div>
                    <p className="text-[#CBD5E1] text-[13px] leading-relaxed">{event.ai.bond_impact}</p>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-bull uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <TrendingUp size={11} /> Sectors Benefiting
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {event.ai.sectors_benefiting.map((s) => (
                        <span key={s} className="px-2 py-0.5 text-[11px] bg-bull/10 border border-bull/20 rounded text-bull">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-bear uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <TrendingDown size={11} /> Sectors at Risk
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {event.ai.sectors_at_risk.map((s) => (
                        <span key={s} className="px-2 py-0.5 text-[11px] bg-bear/10 border border-bear/20 rounded text-bear">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div className="md:col-span-2 flex items-start gap-3 bg-white/5 rounded-lg p-3 mt-1 border border-white/5">
                    <Brain size={16} className="text-sky shrink-0 mt-0.5" />
                    <p className="text-white text-[13px] font-medium leading-relaxed">{event.ai.key_insight}</p>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="text-[11px] font-mono text-[#475569] flex items-center gap-2">
        <span className="w-2 h-2 bg-warn rounded-full animate-pulse inline-block"></span>
        AI predictions are probabilistic estimates based on historical patterns. Not financial advice.
      </div>
    </div>
  );
}
