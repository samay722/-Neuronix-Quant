'use client';

import React, { useState } from 'react';
import { FlaskConical, TrendingDown, TrendingUp, Brain, Loader2, Plus, X, ShieldAlert, Leaf } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface Position {
  symbol: string;
  quantity: number;
  avg_price: number;
}

interface StressResult {
  portfolio: any[];
  total_value: number;
  scenario: string;
  ai_analysis: {
    scenario_summary: string;
    estimated_portfolio_impact_pct: number;
    estimated_dollar_impact: number;
    most_affected_positions: { symbol: string; impact_pct: number; reason: string }[];
    hedges: string[];
    safe_havens: string[];
    ai_recommendation: string;
  };
}

const PRESET_SCENARIOS = [
  'Interest rates rise 2%',
  'Recession hits — GDP falls 3%',
  'NVDA drops 30%',
  'Tech sector crashes 40%',
  'Inflation spikes to 8%',
  'Fed cuts rates aggressively',
  'Dollar strengthens 15%',
  'Oil price surges to $150',
];

export default function PortfolioTwinPage() {
  const [positions, setPositions] = useState<Position[]>([
    { symbol: 'NVDA', quantity: 10, avg_price: 400 },
    { symbol: 'AAPL', quantity: 20, avg_price: 170 },
    { symbol: 'TSLA', quantity: 15, avg_price: 220 },
  ]);
  const [scenario, setScenario] = useState('');
  const [result, setResult] = useState<StressResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addPosition = () => setPositions([...positions, { symbol: '', quantity: 1, avg_price: 0 }]);
  const removePosition = (i: number) => setPositions(positions.filter((_, idx) => idx !== i));
  const updatePosition = (i: number, field: keyof Position, value: string | number) => {
    const updated = [...positions];
    updated[i] = { ...updated[i], [field]: value };
    setPositions(updated);
  };

  const runStressTest = async (scenarioText?: string) => {
    const s = scenarioText || scenario;
    if (!s) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || '/api'}/portfolio-twin/stress-test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ positions, scenario: s }),
      });
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const json = await res.json();
      setResult(json.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const impact = result?.ai_analysis?.estimated_portfolio_impact_pct ?? 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-[24px] font-extrabold text-white mb-2 flex items-center gap-3">
          <div className="w-10 h-10 bg-[rgba(139,92,246,0.15)] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.2)]">
            <FlaskConical size={20} className="text-purple" />
          </div>
          Portfolio Digital Twin
        </h1>
        <p className="text-[#94A3B8] text-[13px] font-mono">
          Simulate any market scenario against your portfolio — AI stress-tests your positions
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Portfolio Builder */}
        <div className="space-y-4">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[14px] font-bold text-white">Your Portfolio</h3>
              <button onClick={addPosition} className="flex items-center gap-1 text-[12px] text-sky hover:text-white transition-colors font-bold">
                <Plus size={14} /> Add Position
              </button>
            </div>
            <div className="space-y-3">
              {positions.map((pos, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input value={pos.symbol} onChange={(e) => updatePosition(i, 'symbol', e.target.value.toUpperCase())}
                    placeholder="AAPL" className="w-24 bg-black/50 border border-white/10 rounded px-3 py-2 text-white text-[13px] font-mono focus:border-sky focus:outline-none uppercase" />
                  <input type="number" value={pos.quantity} onChange={(e) => updatePosition(i, 'quantity', +e.target.value)}
                    placeholder="Qty" className="w-20 bg-black/50 border border-white/10 rounded px-3 py-2 text-white text-[13px] font-mono focus:border-sky focus:outline-none" />
                  <input type="number" value={pos.avg_price} onChange={(e) => updatePosition(i, 'avg_price', +e.target.value)}
                    placeholder="Avg $" className="flex-1 bg-black/50 border border-white/10 rounded px-3 py-2 text-white text-[13px] font-mono focus:border-sky focus:outline-none" />
                  <button onClick={() => removePosition(i)} className="text-[#64748B] hover:text-bear transition-colors">
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          </Card>

          {/* Scenario Input */}
          <Card>
            <h3 className="text-[14px] font-bold text-white mb-4">Enter Scenario</h3>
            <textarea
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              placeholder='e.g. "What if interest rates rise 2%?" or "What happens during a recession?"'
              rows={3}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white text-[13px] font-mono focus:border-purple focus:outline-none transition-colors resize-none mb-4 placeholder-[#475569]"
            />

            <div className="flex flex-wrap gap-2 mb-4">
              {PRESET_SCENARIOS.map((s) => (
                <button key={s} onClick={() => { setScenario(s); runStressTest(s); }}
                  className="px-3 py-1.5 text-[11px] font-bold text-[#94A3B8] hover:text-white border border-white/10 hover:border-white/20 rounded-lg bg-white/[0.02] hover:bg-white/5 transition-all">
                  {s}
                </button>
              ))}
            </div>

            <button onClick={() => runStressTest()} disabled={loading || !scenario}
              className="w-full py-3 rounded-xl bg-purple hover:bg-purple/90 text-white font-bold text-[14px] transition-colors shadow-[0_0_15px_rgba(139,92,246,0.3)] flex items-center justify-center gap-2 disabled:opacity-50">
              {loading ? <><Loader2 size={16} className="animate-spin" /> Running Stress Test...</> : <><FlaskConical size={16} /> Run Stress Test</>}
            </button>
          </Card>
        </div>

        {/* Results */}
        <div className="space-y-4">
          {error && <div className="p-4 rounded-lg bg-bear/10 border border-bear/30 text-bear text-[13px] font-mono">⚠ {error}</div>}

          {result && (
            <>
              {/* Impact Summary */}
              <Card className={`border-2 ${impact < -10 ? 'border-bear/40 bg-bear/5' : impact < 0 ? 'border-warn/40 bg-warn/5' : 'border-bull/40 bg-bull/5'}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="text-[13px] font-bold text-[#94A3B8] uppercase tracking-wider">Portfolio Impact</div>
                  <Badge variant={impact < -10 ? 'warn' : impact < 0 ? 'gray' : 'bull'}>
                    {impact < -15 ? 'SEVERE' : impact < -5 ? 'MODERATE' : impact < 0 ? 'MILD' : 'POSITIVE'}
                  </Badge>
                </div>
                <div className={`text-[40px] font-black mb-2 ${impact < 0 ? 'text-bear' : 'text-bull'}`}>
                  {impact >= 0 ? '+' : ''}{impact?.toFixed(1)}%
                </div>
                <div className="text-[#94A3B8] font-mono text-[13px]">
                  Est. Impact: <span className={`font-bold ${impact < 0 ? 'text-bear' : 'text-bull'}`}>
                    {impact < 0 ? '-' : '+'}${Math.abs(result.ai_analysis.estimated_dollar_impact).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </span>
                </div>
              </Card>

              {/* AI Analysis */}
              <Card>
                <div className="flex items-center gap-2 text-sky text-[11px] font-bold uppercase tracking-wider mb-3">
                  <Brain size={14} /> AI Recommendation
                </div>
                <p className="text-white text-[13px] leading-relaxed mb-4">{result.ai_analysis.ai_recommendation}</p>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-[11px] font-bold text-warn uppercase tracking-wider mb-2 flex items-center gap-1"><ShieldAlert size={12}/> Hedges</div>
                    {result.ai_analysis.hedges.map((h, i) => (
                      <div key={i} className="text-[12px] text-[#94A3B8] mb-1">• {h}</div>
                    ))}
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-bull uppercase tracking-wider mb-2 flex items-center gap-1"><Leaf size={12}/> Safe Havens</div>
                    {result.ai_analysis.safe_havens.map((s, i) => (
                      <div key={i} className="text-[12px] text-[#94A3B8] mb-1">• {s}</div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Most Affected */}
              {result.ai_analysis.most_affected_positions?.length > 0 && (
                <Card>
                  <div className="text-[13px] font-bold text-white mb-3">Most Affected Positions</div>
                  <div className="space-y-3">
                    {result.ai_analysis.most_affected_positions.map((pos, i) => (
                      <div key={i} className="flex items-start justify-between gap-4">
                        <div>
                          <span className="font-bold text-white text-[14px]">{pos.symbol}</span>
                          <p className="text-[#94A3B8] text-[11px] mt-0.5">{pos.reason}</p>
                        </div>
                        <span className="font-bold text-bear text-[14px] shrink-0">{pos.impact_pct}%</span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </>
          )}

          {!result && !loading && (
            <Card className="flex flex-col items-center justify-center py-16 border-dashed border-white/10">
              <FlaskConical size={32} className="text-[#475569] mb-4" />
              <p className="text-[#64748B] text-[14px]">Select a preset scenario or enter your own</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
