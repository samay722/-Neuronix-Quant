'use client';

import React from 'react';
import { Zap, ArrowRight, Activity, Percent } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function ArbitragePage() {
  const arbs = [
    { asset: 'BTC/USDT', exch1: 'Binance', exch2: 'Kraken', price1: '64,250.00', price2: '64,295.50', spread: '0.07%', profit: '+$45.50' },
    { asset: 'ETH/USDT', exch1: 'Coinbase', exch2: 'Binance', price1: '3,450.20', price2: '3,458.00', spread: '0.22%', profit: '+$7.80' },
    { asset: 'SOL/USDT', exch1: 'KuCoin', exch2: 'Kraken', price1: '142.10', price2: '142.65', spread: '0.38%', profit: '+$0.55' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[24px] font-extrabold text-white mb-2 flex items-center gap-3">
            <div className="w-10 h-10 bg-[rgba(14,165,233,0.15)] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(14,165,233,0.2)]">
              <Zap size={20} className="text-[#0EA5E9]" fill="currentColor" />
            </div>
            Arbitrage Scanner
          </h1>
          <p className="text-[#94A3B8] text-[13px] font-mono">Real-time cross-exchange price discrepancies</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="bull" animated>SCANNING LIVE</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-sky/10 flex items-center justify-center text-sky"><Activity size={20}/></div>
          <div>
            <div className="text-[24px] font-black text-white">14</div>
            <div className="text-[#64748B] text-[12px] font-bold uppercase tracking-wider">Active Opps</div>
          </div>
        </Card>
        <Card className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-bull/10 flex items-center justify-center text-bull"><Percent size={20}/></div>
          <div>
            <div className="text-[24px] font-black text-white">0.38%</div>
            <div className="text-[#64748B] text-[12px] font-bold uppercase tracking-wider">Max Spread</div>
          </div>
        </Card>
      </div>

      <Card className="p-0 overflow-hidden border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/10 text-[11px] font-mono text-[#94A3B8] uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">Asset</th>
                <th className="px-6 py-4 font-semibold text-center">Buy Exchange</th>
                <th className="px-6 py-4 font-semibold text-center"></th>
                <th className="px-6 py-4 font-semibold text-center">Sell Exchange</th>
                <th className="px-6 py-4 font-semibold text-right">Spread</th>
                <th className="px-6 py-4 font-semibold text-right">Est. Profit (per unit)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {arbs.map((arb, i) => (
                <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4">
                    <span className="font-bold text-[15px] text-white">{arb.asset}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="text-[13px] font-bold text-[#94A3B8] mb-1">{arb.exch1}</div>
                    <div className="text-[13px] font-mono text-white">${arb.price1}</div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <ArrowRight size={16} className="text-sky mx-auto" />
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="text-[13px] font-bold text-[#94A3B8] mb-1">{arb.exch2}</div>
                    <div className="text-[13px] font-mono text-white">${arb.price2}</div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Badge variant="sky" className="font-mono text-[13px]">{arb.spread}</Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="font-mono font-bold text-[15px] text-bull">{arb.profit}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
