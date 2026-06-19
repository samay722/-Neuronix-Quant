'use client';

import React from 'react';
import { Trophy, Medal, Crown, TrendingUp, Users } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import toast from 'react-hot-toast';

export default function TournamentsPage() {
  const leaderboard = [
    { rank: 1, user: 'AlphaSeeker', strategy: 'Mean Reversion v2', sharpe: '3.12', return: '+45.2%' },
    { rank: 2, user: 'QuantKing', strategy: 'Volatility Arb', sharpe: '2.85', return: '+38.1%' },
    { rank: 3, user: 'NeuralNet', strategy: 'Transformer Pred', sharpe: '2.71', return: '+51.4%' },
    { rank: 4, user: 'MacroTrader', strategy: 'Global Macro', sharpe: '2.15', return: '+22.8%' },
    { rank: 5, user: 'ThetaGang', strategy: 'Iron Condor AI', sharpe: '1.98', return: '+18.5%' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[24px] font-extrabold text-white mb-2 flex items-center gap-3">
            <div className="w-10 h-10 bg-[rgba(234,179,8,0.15)] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(234,179,8,0.2)]">
              <Trophy size={20} className="text-[#EAB308]" />
            </div>
            Quant Tournaments
          </h1>
          <p className="text-[#94A3B8] text-[13px] font-mono">Compete with other quants. Ranked by Risk-Adjusted Returns (Sharpe).</p>
        </div>
        <button 
          onClick={() => toast.success('Successfully entered Season 4: Volatility Crush!')}
          className="flex items-center gap-2 px-4 py-2 bg-sky/20 hover:bg-sky/30 border border-sky/50 rounded-lg text-[13px] font-semibold text-sky transition-colors shadow-[0_0_15px_rgba(14,165,233,0.2)]"
        >
          <Users size={16} /> Enter Active Tournament
        </button>
      </div>

      <Card className="p-0 overflow-hidden border-white/10">
        <div className="p-6 border-b border-white/5 bg-gradient-to-r from-[rgba(234,179,8,0.1)] to-transparent">
          <div className="flex items-center gap-3 mb-2">
            <Crown size={24} className="text-[#EAB308]" />
            <h2 className="text-[18px] font-bold text-white">Season 4: Volatility Crush</h2>
          </div>
          <p className="text-[#94A3B8] text-[13px]">Ends in: 14 days 08 hours</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/10 text-[11px] font-mono text-[#94A3B8] uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold text-center w-20">Rank</th>
                <th className="px-6 py-4 font-semibold">Quant / User</th>
                <th className="px-6 py-4 font-semibold">Strategy Name</th>
                <th className="px-6 py-4 font-semibold text-right">Sharpe Ratio</th>
                <th className="px-6 py-4 font-semibold text-right">YTD Return</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {leaderboard.map((row) => (
                <tr key={row.rank} className={`hover:bg-white/[0.02] transition-colors ${row.rank === 1 ? 'bg-[rgba(234,179,8,0.05)]' : ''}`}>
                  <td className="px-6 py-4 text-center">
                    {row.rank === 1 ? (
                      <div className="w-8 h-8 rounded-full bg-[#EAB308]/20 text-[#EAB308] flex items-center justify-center mx-auto shadow-[0_0_10px_rgba(234,179,8,0.3)]"><Crown size={14}/></div>
                    ) : row.rank === 2 ? (
                      <div className="w-8 h-8 rounded-full bg-[#94A3B8]/20 text-[#94A3B8] flex items-center justify-center mx-auto"><Medal size={14}/></div>
                    ) : row.rank === 3 ? (
                      <div className="w-8 h-8 rounded-full bg-[#B45309]/20 text-[#B45309] flex items-center justify-center mx-auto"><Medal size={14}/></div>
                    ) : (
                      <span className="font-mono font-bold text-[#64748B] text-[14px]">#{row.rank}</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-bold text-[14px] text-white">{row.user}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[#94A3B8] text-[13px]">{row.strategy}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Badge variant="sky" className="font-mono text-[13px]">{row.sharpe}</Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="font-mono font-bold text-[14px] text-bull">{row.return}</span>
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
