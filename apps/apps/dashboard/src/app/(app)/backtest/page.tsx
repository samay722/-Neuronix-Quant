'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { MetricCard } from '@/components/ui/MetricCard';
import { Badge } from '@/components/ui/Badge';
import { Play } from 'lucide-react';

export default function BacktestPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [form, setForm] = useState({
    symbol: 'AAPL',
    strategy: 'ma_crossover',
    start: '2020-01-01',
    end: '2024-12-31',
    initial_capital: '10000',
    fast_period: '20',
    slow_period: '50',
    rsi_period: '14',
    rsi_oversold: '30',
    rsi_overbought: '70',
  });

  const handleRun = async () => {
    setLoading(true);
    try {
      const payload: any = {
        symbol: form.symbol.toUpperCase(),
        strategy: form.strategy,
        start: form.start,
        end: form.end,
        initial_capital: parseFloat(form.initial_capital),
      };
      if (form.strategy === 'ma_crossover') {
        payload.fast_period = parseInt(form.fast_period);
        payload.slow_period = parseInt(form.slow_period);
      } else if (form.strategy === 'rsi') {
        payload.rsi_period = parseInt(form.rsi_period);
        payload.rsi_oversold = parseInt(form.rsi_oversold);
        payload.rsi_overbought = parseInt(form.rsi_overbought);
      }
      const data = await api.post('/backtest/run', payload);
      setResult(data);
    } catch (err: any) {
      alert(err.detail || err.message || 'Backtest failed');
    } finally {
      setLoading(false);
    }
  };

  const isGreen = result && result.total_return_pct >= 0;

  return (
    <div className="space-y-6 fade-in duration-500">
      <div className="mb-6">
        <h2 className="text-[22px] font-bold">Backtesting Engine</h2>
        <p className="text-[#a0aec0] text-[13px] mt-1">
          Test strategies on historical data — MA crossover, RSI mean reversion, or buy &amp; hold
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ─── Config Panel ─────────────────────────────── */}
        <Card>
          <CardHeader title="Strategy Configuration" />
          <CardBody className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Symbol</label>
              <input
                value={form.symbol}
                onChange={e => setForm({ ...form, symbol: e.target.value.toUpperCase() })}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none"
                placeholder="AAPL"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Strategy</label>
              <select
                value={form.strategy}
                onChange={e => setForm({ ...form, strategy: e.target.value })}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none [&>option]:bg-[#0a0f2e]"
              >
                <option value="ma_crossover">MA Crossover</option>
                <option value="rsi">RSI Mean Reversion</option>
                <option value="buy_hold">Buy &amp; Hold</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Start</label>
                <input type="date" value={form.start} onChange={e => setForm({ ...form, start: e.target.value })}
                  className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">End</label>
                <input type="date" value={form.end} onChange={e => setForm({ ...form, end: e.target.value })}
                  className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Initial Capital ($)</label>
              <input type="number" value={form.initial_capital} onChange={e => setForm({ ...form, initial_capital: e.target.value })}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" />
            </div>

            {/* Strategy-specific params */}
            {form.strategy === 'ma_crossover' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Fast MA</label>
                  <input type="number" value={form.fast_period} onChange={e => setForm({ ...form, fast_period: e.target.value })}
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Slow MA</label>
                  <input type="number" value={form.slow_period} onChange={e => setForm({ ...form, slow_period: e.target.value })}
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" />
                </div>
              </div>
            )}

            {form.strategy === 'rsi' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">RSI Period</label>
                  <input type="number" value={form.rsi_period} onChange={e => setForm({ ...form, rsi_period: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Oversold</label>
                    <input type="number" value={form.rsi_oversold} onChange={e => setForm({ ...form, rsi_oversold: e.target.value })}
                      className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Overbought</label>
                    <input type="number" value={form.rsi_overbought} onChange={e => setForm({ ...form, rsi_overbought: e.target.value })}
                      className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" />
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={handleRun}
              disabled={loading}
              className="w-full py-3 mt-2 bg-gradient-2 rounded-lg text-white font-semibold text-[15px] shadow-[0_4px_20px_rgba(66,153,225,0.4)] hover:-translate-y-0.5 disabled:opacity-70 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  Running backtest...
                </>
              ) : (
                <><Play size={18} /> Run Backtest</>
              )}
            </button>
          </CardBody>
        </Card>

        {/* ─── Results Panel ────────────────────────────── */}
        <div className="lg:col-span-2 space-y-4">
          {result ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 animate-in fade-in slide-in-from-right-8 duration-500">
                <MetricCard label="Total Return" value={`${result.total_return_pct >= 0 ? '+' : ''}${result.total_return_pct}%`} glowColor={isGreen ? 'bull' : 'bear'} />
                <MetricCard label="CAGR" value={`${result.cagr_pct >= 0 ? '+' : ''}${result.cagr_pct}%`} glowColor={result.cagr_pct >= 0 ? 'bull' : 'bear'} />
                <MetricCard label="Sharpe Ratio" value={result.sharpe_ratio} glowColor={result.sharpe_ratio >= 1 ? 'bull' : 'sky'} />
                <MetricCard label="Max Drawdown" value={`${result.max_drawdown_pct}%`} glowColor="bear" />
                <MetricCard label="Win Rate" value={`${result.win_rate_pct}%`} glowColor="purple" />
                <MetricCard label="Total Trades" value={result.total_trades} glowColor="sky" />
              </div>

              <Card>
                <CardHeader
                  title={`${result.symbol} · ${result.strategy}`}
                  action={
                    <Badge variant={isGreen ? 'bull' : 'bear'}>
                      ${result.final_equity?.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </Badge>
                  }
                />
                <CardBody className="pt-0 overflow-x-auto">
                  <p className="text-xs text-[#a0aec0] mb-4">
                    {result.start} → {result.end} · Initial: ${parseFloat(form.initial_capital).toLocaleString()}
                  </p>
                  {result.trades && result.trades.length > 0 ? (
                    <table className="w-full text-left text-[12px] border-collapse">
                      <thead>
                        <tr className="border-b border-white/10">
                          <th className="py-2 px-3 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Entry</th>
                          <th className="py-2 px-3 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Exit</th>
                          <th className="py-2 px-3 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Entry $</th>
                          <th className="py-2 px-3 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Exit $</th>
                          <th className="py-2 px-3 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">P&L %</th>
                          <th className="py-2 px-3 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Result</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.trades.slice(0, 20).map((t: any, i: number) => (
                          <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                            <td className="py-2.5 px-3 font-mono text-[#a0aec0]">{t.entry_date}</td>
                            <td className="py-2.5 px-3 font-mono text-[#a0aec0]">{t.exit_date}</td>
                            <td className="py-2.5 px-3 font-mono">${t.entry_price}</td>
                            <td className="py-2.5 px-3 font-mono">${t.exit_price}</td>
                            <td className={`py-2.5 px-3 font-mono font-bold ${t.pnl_pct >= 0 ? 'text-[#48bb78]' : 'text-[#fc8181]'}`}>
                              {t.pnl_pct >= 0 ? '+' : ''}{t.pnl_pct}%
                            </td>
                            <td className="py-2.5 px-3">
                              <Badge variant={t.result === 'Win' ? 'bull' : 'bear'}>{t.result}</Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="text-[#a0aec0] text-sm">No closed trades in this period.</div>
                  )}
                </CardBody>
              </Card>
            </>
          ) : (
            <Card className="h-full min-h-[400px] flex items-center justify-center">
              <CardBody>
                <div className="text-center">
                  <Play size={48} className="mx-auto mb-4 opacity-30 text-[#a0aec0]" />
                  <h3 className="text-base font-semibold text-[#f0f4ff] mb-2">Configure &amp; Run a Backtest</h3>
                  <p className="text-sm text-[#a0aec0]">Select a strategy and date range, then click Run Backtest</p>
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
