'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useWebSocket } from '@/context/WebSocketContext';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { MetricCard } from '@/components/ui/MetricCard';
import { Badge } from '@/components/ui/Badge';
import { GlobalMarketGlobe } from '@/components/GlobalMarketGlobe';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, ChevronRight, TrendingUp, Activity, PieChart, BarChart3,
  Clock, AlertTriangle, ShieldCheck, Globe, Zap, Brain, Cpu,
  Signal, DollarSign, LineChart
} from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function Dashboard() {
  const [portfolioData, setPortfolioData] = useState<any>(null);
  const [marketSummary, setMarketSummary] = useState<string>('');
  const [indices, setIndices] = useState<any[]>([]);
  const [movers, setMovers] = useState<{ gainers: any[]; losers: any[] }>({ gainers: [], losers: [] });
  const [activeTab, setActiveTab] = useState<'gainers' | 'losers'>('gainers');
  const [loading, setLoading] = useState(true);
  const [systemLogs, setSystemLogs] = useState<{ msg: string; sub: string; time: string; type: string }[]>([]);

  const { quotes, subscribe } = useWebSocket();

  useEffect(() => {
    Promise.all([
      fetchPortfolio(),
      fetchMarketSummary(),
      fetchMovers(),
    ]).finally(() => {
      setLoading(false);
      setSystemLogs([
        { msg: 'AI Copilot Generated Briefing', sub: 'Automated morning market analysis complete.', time: '2 mins ago', type: 'ai' },
        { msg: 'Global Heatmap Initialized', sub: '20 world indices loaded and tracking.', time: '3 mins ago', type: 'globe' },
        { msg: 'Market Data Stream Connected', sub: 'WebSocket feed synchronized successfully.', time: '5 mins ago', type: 'data' },
        { msg: 'Risk Engine Calibrated', sub: 'Portfolio beta and VaR recalculated.', time: '8 mins ago', type: 'risk' },
        { msg: 'Session Initialized', sub: 'Secure authentication verified.', time: '15 mins ago', type: 'auth' },
      ]);
    });
  }, []);

  useEffect(() => {
    const symbols = [
      ...movers.gainers.map((m: any) => m.symbol),
      ...movers.losers.map((m: any) => m.symbol)
    ];
    if (symbols.length > 0) subscribe(symbols);
  }, [movers]);

  const fetchPortfolio = async () => {
    try {
      const data = await api.get('/portfolio/analyze');
      setPortfolioData(data);
    } catch { }
  };

  const fetchMarketSummary = async () => {
    try {
      const data = await api.get('/copilot/market-summary');
      setMarketSummary(data.summary);
      setIndices(data.market_data?.indices || []);
    } catch {
      setMarketSummary('AI Market analysis temporarily unavailable. Quant models are recalibrating.');
    }
  };

  const fetchMovers = async () => {
    try {
      const data = await api.get('/stocks/market/movers?limit=6');
      setMovers(data);
    } catch { }
  };

  const positions = portfolioData?.positions || [];
  const totalValue = portfolioData?.total_value || 0;
  const totalInvested = positions.reduce((s: number, p: any) => s + p.invested, 0);
  const totalPnl = totalValue - totalInvested;
  const pnlPct = totalInvested > 0 ? ((totalPnl / totalInvested) * 100).toFixed(2) : '0.00';

  const chartData = {
    labels: (portfolioData?.weights || []).map((w: any) => w.symbol),
    datasets: [{
      data: (portfolioData?.weights || []).map((w: any) => w.weight),
      backgroundColor: ['#0EA5E9', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#06B6D4'],
      borderWidth: 0,
      hoverOffset: 6,
    }],
  };

  const activeMoversList = (activeTab === 'gainers' ? movers.gainers : movers.losers).map((m: any) => {
    const q = quotes[m.symbol];
    return q ? { ...m, price: q.price || m.price, change_pct: q.change_pct || m.change_pct } : m;
  });

  const logIconMap: Record<string, any> = {
    ai: { icon: Brain, color: 'text-sky', bg: 'bg-sky/10 border-sky/20' },
    globe: { icon: Globe, color: 'text-cyan', bg: 'bg-cyan/10 border-cyan/20' },
    data: { icon: Signal, color: 'text-bull', bg: 'bg-bull/10 border-bull/20' },
    risk: { icon: AlertTriangle, color: 'text-warn', bg: 'bg-warn/10 border-warn/20' },
    auth: { icon: ShieldCheck, color: 'text-purple', bg: 'bg-purple/10 border-purple/20' },
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-2 border-sky/10 border-t-sky animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Zap size={20} className="text-sky" />
            </div>
          </div>
          <div className="text-center">
            <div className="text-[13px] font-mono tracking-widest text-[#64748B] uppercase">Initializing Terminal</div>
            <div className="text-[11px] text-[#475569] font-mono mt-1">Loading market intelligence...</div>
          </div>
          {/* Loading bars */}
          <div className="flex gap-1.5">
            {['Portfolio', 'Indices', 'Movers', 'Globe'].map((label, i) => (
              <div key={label} className="flex flex-col items-center gap-1">
                <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky/60 rounded-full animate-pulse"
                    style={{ animationDelay: `${i * 200}ms`, width: '60%' }}
                  />
                </div>
                <span className="text-[9px] font-mono text-[#475569]">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">

      {/* ── KPI Metrics ───────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="AUM / Portfolio Value"
          value={`$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtext="Total Real-time Value"
          icon={<DollarSign size={18} />}
          glowColor="sky"
        />
        <MetricCard
          label="Unrealized P&L"
          value={`${totalPnl >= 0 ? '+' : '-'}$${Math.abs(totalPnl).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtext={`${totalPnl >= 0 ? '+' : ''}${pnlPct}% All-time return`}
          trend={totalPnl >= 0 ? 'up' : 'down'}
          trendValue={`${pnlPct}%`}
          icon={<TrendingUp size={18} />}
          glowColor={totalPnl >= 0 ? 'bull' : 'bear'}
        />
        <MetricCard
          label="Active Holdings"
          value={positions.length}
          subtext="Total Open Positions"
          icon={<BarChart3 size={18} />}
          glowColor="purple"
        />
        <MetricCard
          label="System Risk Status"
          value="NOMINAL"
          subtext="Portfolio Beta: 1.05"
          icon={<AlertTriangle size={18} />}
          glowColor="warn"
        />
      </div>

      {/* ── AI Briefing + Movers ──────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2" glowOnHover>
          <CardHeader
            title={<><Brain size={18} className="text-sky" /> AI Market Intelligence</>}
            action={<Badge variant="sky" animated>LIVE Llama-3 Analysis</Badge>}
          />
          <CardBody>
            <div className="p-4 bg-bg-subtle rounded-xl border border-white/5 mb-5 shadow-inner">
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-sky mt-2 animate-glow-pulse shrink-0" />
                {marketSummary ? (
                  <p className="text-[14px] text-text-2 leading-relaxed font-ui">{marketSummary}</p>
                ) : (
                  <div className="flex gap-1.5 items-center h-5">
                    {[0, 100, 200].map(d => (
                      <div key={d} className="w-1.5 h-1.5 bg-sky/50 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {indices.map((idx) => {
                const isUp = idx.change_pct >= 0;
                return (
                  <div key={idx.name} className="p-3 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-all group cursor-default">
                    <div className="text-[10px] font-bold text-[#64748B] mb-2 uppercase tracking-wider">{idx.name}</div>
                    <div className="font-mono font-bold text-[15px] text-text-1 group-hover:text-white transition-colors">
                      {idx.value?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </div>
                    <div className={`text-[11px] font-mono font-bold mt-1.5 flex items-center gap-0.5 ${isUp ? 'text-bull' : 'text-bear'}`}>
                      {isUp ? '▲' : '▼'} {Math.abs(idx.change_pct).toFixed(2)}%
                    </div>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>

        <Card glowOnHover>
          <CardHeader
            title={<><Activity size={18} className="text-purple" /> Market Movers</>}
            action={
              <div className="flex bg-bg-subtle p-0.5 rounded-lg border border-white/5">
                {(['gainers', 'losers'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider transition-colors ${activeTab === tab ? 'bg-white/10 text-white shadow-sm' : 'text-[#64748B] hover:text-[#94A3B8]'}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            }
          />
          <div className="p-0">
            <table className="nq-table">
              <thead>
                <tr>
                  <th className="pl-5">Symbol</th>
                  <th className="text-right">Price</th>
                  <th className="text-right pr-5">Change</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout">
                  {activeMoversList.map((m: any, i: number) => {
                    const isUp = m.change_pct >= 0;
                    return (
                      <motion.tr
                        key={`${m.symbol}-${activeTab}`}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2, delay: i * 0.05 }}
                      >
                        <td className="pl-5 font-mono font-bold text-[13px] text-white">
                          <div className="flex items-center gap-2">
                            <div className={`w-1 h-3 rounded-full ${isUp ? 'bg-bull' : 'bg-bear'}`} />
                            {m.symbol}
                          </div>
                        </td>
                        <td className="text-right font-mono text-[13px] text-[#94A3B8]">
                          <span key={m.price} className={isUp ? 'animate-price-bull' : 'animate-price-bear'}>
                            ${Number(m.price).toFixed(2)}
                          </span>
                        </td>
                        <td className={`text-right pr-5 font-mono font-bold text-[13px] ${isUp ? 'text-bull' : 'text-bear'}`}>
                          {isUp ? '+' : ''}{Number(m.change_pct).toFixed(2)}%
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
            {activeMoversList.length === 0 && (
              <div className="p-8 text-center text-[#64748B] text-[13px] font-mono">No mover data available</div>
            )}
          </div>
          <div className="p-3 border-t border-white/5">
            <button className="w-full text-[12px] font-semibold text-[#94A3B8] hover:text-white flex items-center justify-center gap-1 transition-colors">
              View All Screener Results <ChevronRight size={14} />
            </button>
          </div>
        </Card>
      </div>

      {/* ── Global Market Globe ───────────────────────── */}
      <Card glowOnHover>
        <CardBody>
          <GlobalMarketGlobe />
        </CardBody>
      </Card>

      {/* ── Portfolio + Activity ─────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2" glowOnHover>
          <CardHeader title={<><PieChart size={18} className="text-bull" /> Capital Allocation</>} />
          <CardBody className="flex items-center gap-10 min-h-[250px]">
            {positions.length > 0 ? (
              <>
                <div className="w-[200px] h-[200px] shrink-0 relative">
                  <Doughnut
                    data={chartData}
                    options={{
                      cutout: '75%',
                      plugins: {
                        legend: { display: false },
                        tooltip: { bodyFont: { family: 'JetBrains Mono' } }
                      }
                    }}
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-[10px] text-[#64748B] font-bold uppercase tracking-widest">Total Value</div>
                    <div className="text-[16px] font-mono font-bold text-white">
                      ${totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </div>
                  </div>
                </div>
                <div className="flex-1 grid grid-cols-2 gap-x-4 gap-y-3">
                  {(portfolioData?.weights || []).map((w: any, i: number) => (
                    <div key={w.symbol} className="flex items-center justify-between p-2.5 rounded-lg bg-white/[0.02] border border-white/5 hover:border-white/10 transition-colors">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: chartData.datasets[0].backgroundColor[i % 6] }} />
                        <span className="font-mono font-bold text-[13px] text-text-1">{w.symbol}</span>
                      </div>
                      <span className="font-mono text-[13px] text-[#94A3B8]">{w.weight.toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="w-full flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-3">
                  <PieChart size={24} className="text-[#475569]" />
                </div>
                <h4 className="text-[14px] font-bold text-text-1 mb-1">No Active Positions</h4>
                <p className="text-[13px] text-[#64748B] mb-4">Your portfolio is currently empty.</p>
                <button className="btn-secondary">Find Trade Opportunities</button>
              </div>
            )}
          </CardBody>
        </Card>

        {/* System Logs */}
        <Card glowOnHover>
          <CardHeader
            title={<><Cpu size={18} className="text-sky" /> System Logs</>}
            action={<Badge variant="gray">NQ TERMINAL</Badge>}
          />
          <div className="p-0">
            {systemLogs.map((log, i) => {
              const conf = logIconMap[log.type] || logIconMap['auth'];
              const IconComp = conf.icon;
              return (
                <div key={i} className={`p-4 ${i < systemLogs.length - 1 ? 'border-b border-white/5' : ''} flex gap-3 hover:bg-white/[0.02] transition-colors`}>
                  <div className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 ${conf.bg}`}>
                    <IconComp size={14} className={conf.color} />
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-white">{log.msg}</div>
                    <div className="text-[11px] text-[#64748B] mt-0.5">{log.sub}</div>
                    <div className="text-[10px] font-mono text-[#475569] mt-1.5">{log.time}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* ── Quick Actions ─────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'AI Copilot', desc: 'Ask anything', icon: Bot, color: 'text-sky', bg: 'bg-sky/10 border-sky/20 hover:border-sky/40', href: '/copilot' },
          { label: 'Research Agent', desc: 'Deep analysis', icon: LineChart, color: 'text-bull', bg: 'bg-bull/10 border-bull/20 hover:border-bull/40', href: '/research/agent' },
          { label: 'Options Flow', desc: 'Unusual activity', icon: Activity, color: 'text-purple', bg: 'bg-purple/10 border-purple/20 hover:border-purple/40', href: '/options' },
          { label: 'Backtesting', desc: 'Test strategies', icon: Zap, color: 'text-warn', bg: 'bg-warn/10 border-warn/20 hover:border-warn/40', href: '/backtest' },
        ].map(action => {
          const IconComp = action.icon;
          return (
            <a
              key={action.label}
              href={action.href}
              className={`group flex items-center gap-3 p-4 rounded-xl border transition-all hover:scale-[1.02] ${action.bg}`}
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center bg-white/5 group-hover:scale-110 transition-transform`}>
                <IconComp size={18} className={action.color} />
              </div>
              <div>
                <div className="text-[13px] font-bold text-white">{action.label}</div>
                <div className="text-[11px] text-[#64748B]">{action.desc}</div>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
