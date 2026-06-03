'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { MetricCard } from '@/components/ui/MetricCard';
import { Search } from 'lucide-react';

export default function RiskPage() {
  const [symbol, setSymbol] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);

  const handleSearch = async () => {
    if (!symbol) return;
    setLoading(true);
    try {
      const res = await api.get(`/stocks/${symbol}/risk`);
      setData(res);
    } catch (error: any) {
      alert(error.detail || 'Risk analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 fade-in duration-500">
      <div className="mb-6">
        <h2 className="text-[22px] font-bold">Risk Analyzer</h2>
        <p className="text-[#a0aec0] text-[13px] mt-1">Beta, Sharpe Ratio, VaR, and drawdown analysis</p>
      </div>

      <Card className="mb-6">
        <CardBody>
          <div className="flex gap-3">
            <div className="flex-1 flex items-center gap-2.5 bg-white/5 border border-white/10 rounded-lg px-4 focus-within:border-[#4299e1] focus-within:bg-[#4299e1]/10 transition-colors">
              <Search size={18} className="text-[#a0aec0]" />
              <input 
                type="text" 
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Enter ticker symbol (e.g., AAPL)" 
                className="w-full bg-transparent border-none outline-none text-[#f0f4ff] py-3.5"
              />
            </div>
            <button 
              onClick={handleSearch}
              disabled={loading}
              className="bg-gradient-2 px-8 rounded-lg text-white font-semibold text-[15px] shadow-[0_4px_16px_rgba(66,153,225,0.3)] hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
            >
              {loading ? 'Analyzing...' : 'Analyze Risk'}
            </button>
          </div>
        </CardBody>
      </Card>

      {data && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <MetricCard 
              label="Beta" 
              value={data.beta || '—'} 
              subtext={data.beta > 1 ? 'More volatile than market' : 'Less volatile than market'}
              glowColor={Math.abs(data.beta) > 1.5 ? 'bear' : 'sky'}
            />
            <MetricCard 
              label="Annual Volatility" 
              value={data.volatility_annualized_pct ? `${data.volatility_annualized_pct}%` : '—'} 
              subtext="1 std deviation"
              glowColor="purple"
            />
            <MetricCard 
              label="Sharpe Ratio" 
              value={data.sharpe_ratio || '—'} 
              subtext={data.sharpe_ratio > 1 ? 'Good risk-adjusted return' : 'Below average'}
              glowColor={data.sharpe_ratio > 1 ? 'bull' : 'bear'}
            />
            <MetricCard 
              label="Max Drawdown" 
              value={data.max_drawdown_pct ? `${data.max_drawdown_pct}%` : '—'} 
              subtext="Worst peak-to-trough"
              glowColor="bear"
            />
            <MetricCard 
              label="VaR (95%)" 
              value={data.var_95_pct ? `${data.var_95_pct}%` : '—'} 
              subtext="Daily loss at 95% confidence"
              glowColor="warn"
            />
            <MetricCard 
              label="Risk Level" 
              value={data.risk_level || '—'} 
              subtext="Overall classification"
              glowColor={data.risk_level === 'Low' ? 'bull' : data.risk_level === 'Medium' ? 'sky' : 'bear'}
            />
          </div>

          <Card>
            <CardHeader title={`${symbol} Risk Summary`} />
            <CardBody>
              <div className="text-[14px] leading-relaxed text-[#a0aec0] space-y-4">
                <p>
                  Beta of <strong className="text-white">{data.beta || 'N/A'}</strong> means this stock is{' '}
                  {data.beta > 1.2 ? 'significantly more volatile than the S&P 500 — expect larger swings in both directions.' 
                    : data.beta < 0.8 ? 'less volatile than the market — more stable but may underperform in bull runs.' 
                    : 'roughly in line with market volatility.'}
                </p>
                <p>
                  The Sharpe ratio of <strong className="text-white">{data.sharpe_ratio || 'N/A'}</strong> indicates{' '}
                  {data.sharpe_ratio > 1.5 ? 'excellent risk-adjusted returns.' 
                    : data.sharpe_ratio > 0.5 ? 'acceptable risk-adjusted performance.' 
                    : 'poor return compensation for the risk taken.'}
                </p>
                <p>
                  With a maximum drawdown of <strong className="text-white">{data.max_drawdown_pct || 'N/A'}%</strong>,{' '}
                  investors should be prepared for significant temporary losses in adverse conditions.
                </p>
                <div className="mt-6 pt-6 border-t border-white/10">
                  Overall Risk Classification:{' '}
                  <strong className={`ml-2 text-lg ${
                    data.risk_level === 'Low' ? 'text-[#48bb78]' : 
                    data.risk_level === 'Medium' ? 'text-[#63b3ed]' : 'text-[#fc8181]'
                  }`}>
                    {data.risk_level}
                  </strong>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}
