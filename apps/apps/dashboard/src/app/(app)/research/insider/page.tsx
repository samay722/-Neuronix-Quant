'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { MetricCard } from '@/components/ui/MetricCard';
import { Badge } from '@/components/ui/Badge';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Building2, Landmark, TrendingUp, TrendingDown, Clock, Info, Activity } from 'lucide-react';

export default function InsiderTradingPage() {
  const [trades, setTrades] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'congress' | 'corporate'>('congress');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrades(activeTab);
  }, [activeTab]);

  const fetchTrades = async (tab: 'congress' | 'corporate') => {
    setLoading(true);
    try {
      const data = await api.get(`/alt-data/insider/${tab}?limit=50`);
      setTrades(data);
    } catch (error) {
      console.error('Failed to fetch insider trades', error);
    } finally {
      setLoading(false);
    }
  };

  const totalBuyVol = trades.filter(t => t.type === 'BUY').length;
  const totalSellVol = trades.filter(t => t.type === 'SELL').length;
  const buyRatio = totalBuyVol / (totalBuyVol + totalSellVol) * 100 || 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[24px] font-extrabold text-white mb-2 flex items-center gap-3">
            <div className="w-10 h-10 bg-[rgba(139,92,246,0.15)] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.2)]">
              <Eye size={20} className="text-purple" />
            </div>
            Insider & Congress Trading
          </h1>
          <p className="text-[#94A3B8] text-[13px] font-mono">Real-time alternative data tracking institutional and political trades.</p>
        </div>
        <div className="flex bg-bg-subtle border border-white/5 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('congress')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-bold uppercase tracking-wider transition-all ${
              activeTab === 'congress' ? 'bg-white/10 text-white shadow-sm' : 'text-[#64748B] hover:text-[#94A3B8]'
            }`}
          >
            <Landmark size={16} /> Congress
          </button>
          <button
            onClick={() => setActiveTab('corporate')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-bold uppercase tracking-wider transition-all ${
              activeTab === 'corporate' ? 'bg-white/10 text-white shadow-sm' : 'text-[#64748B] hover:text-[#94A3B8]'
            }`}
          >
            <Building2 size={16} /> Corporate
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <MetricCard
          label="Total Tracked Trades (30D)"
          value={trades.length}
          icon={<Activity size={18} />}
          glowColor="sky"
        />
        <MetricCard
          label="Buy / Sell Ratio"
          value={`${buyRatio.toFixed(1)}%`}
          subtext={`${totalBuyVol} Buys / ${totalSellVol} Sells`}
          trend={buyRatio >= 50 ? 'up' : 'down'}
          trendValue="Bullish Bias"
          icon={<TrendingUp size={18} />}
          glowColor={buyRatio >= 50 ? 'bull' : 'bear'}
        />
        <MetricCard
          label="Data Source Status"
          value="LIVE"
          subtext="Simulated Backend Active"
          icon={<Clock size={18} />}
          glowColor="warn"
        />
      </div>

      <Card>
        <CardHeader 
          title={`Recent ${activeTab === 'congress' ? 'Congressional' : 'Corporate'} Trades`}
          action={<Badge variant="purple" animated>LIVE FEED</Badge>}
        />
        <div className="p-0">
          <table className="nq-table">
            <thead>
              <tr>
                <th className="pl-6 py-4">Filer</th>
                <th className="py-4">Ticker</th>
                <th className="py-4">Action</th>
                <th className="py-4">Estimated Value</th>
                <th className="py-4 text-right">Trade Date</th>
                <th className="py-4 text-right pr-6">Report Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-10">
                    <div className="w-6 h-6 border-2 border-sky/30 border-t-sky rounded-full animate-spin mx-auto"></div>
                  </td>
                </tr>
              ) : (
                <AnimatePresence>
                  {trades.map((trade, i) => (
                    <motion.tr
                      key={trade.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.02 }}
                    >
                      <td className="pl-6 py-4">
                        <div className="font-semibold text-[14px] text-white">{trade.name}</div>
                        <div className="text-[12px] text-[#64748B] flex items-center gap-1.5 mt-0.5">
                          {activeTab === 'congress' ? <Landmark size={12} /> : <Building2 size={12} />}
                          {trade.position} • {trade.party}
                        </div>
                      </td>
                      <td className="py-4">
                        <span className="font-mono font-bold text-[14px] text-white bg-white/5 px-2 py-1 rounded border border-white/5">
                          {trade.symbol}
                        </span>
                      </td>
                      <td className="py-4">
                        <Badge variant={trade.type === 'BUY' ? 'bull' : 'bear'} className="font-mono font-bold tracking-widest text-[11px]">
                          {trade.type}
                        </Badge>
                      </td>
                      <td className="py-4">
                        <div className="font-mono text-[13px] text-[#94A3B8]">{trade.amount_range}</div>
                      </td>
                      <td className="py-4 text-right font-mono text-[13px] text-[#94A3B8]">{trade.trade_date}</td>
                      <td className="py-4 text-right pr-6 font-mono text-[13px] text-[#94A3B8]">{trade.report_date}</td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )}
            </tbody>
          </table>
        </div>
      </Card>
      
      <div className="flex items-start gap-3 p-4 bg-warn/10 border border-warn/20 rounded-xl mt-6">
        <Info className="text-warn shrink-0 mt-0.5" size={16} />
        <div className="text-[13px] text-warn/90">
          <strong>Notice:</strong> This feed currently uses a simulated AI data source for demonstration purposes. In a production environment, this would be wired to a live SEC Edgar or Quiver Quantitative websocket feed.
        </div>
      </div>
    </div>
  );
}
