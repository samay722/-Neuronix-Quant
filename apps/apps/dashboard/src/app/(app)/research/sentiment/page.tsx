'use client';

import React from 'react';
import { MessageSquare, MessageCircle, TrendingUp, TrendingDown, Activity, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function SentimentPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[24px] font-extrabold text-white mb-2 flex items-center gap-3">
            <div className="w-10 h-10 bg-[rgba(139,92,246,0.15)] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.2)]">
              <MessageSquare size={20} className="text-[#8B5CF6]" />
            </div>
            Social Sentiment Dashboard
          </h1>
          <p className="text-[#94A3B8] text-[13px] font-mono">Real-time NLP analysis of Twitter, Reddit, and Financial News</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Fear & Greed Index */}
        <Card glowOnHover className="flex flex-col items-center justify-center py-8">
          <div className="text-[#94A3B8] text-[12px] font-bold uppercase tracking-wider mb-6">Market Mood</div>
          <div className="relative w-48 h-24 overflow-hidden">
            <div className="w-48 h-48 rounded-full border-[20px] border-white/5 border-t-bull border-r-bull rotate-45 transition-transform duration-1000 ease-out" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-white shadow-[0_0_10px_white]" />
          </div>
          <div className="text-[32px] font-black text-bull mt-4 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]">EXTREME GREED</div>
          <div className="text-[#64748B] text-[12px] font-mono mt-1">Score: 82 / 100</div>
        </Card>

        {/* Trending Tickers */}
        <Card className="col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="text-white font-bold text-[15px] flex items-center gap-2">
              <MessageCircle size={16} className="text-[#1DA1F2]" /> Trending Tickers
            </div>
            <Badge variant="sky">Live 🔴</Badge>
          </div>
          <div className="space-y-3">
            {[
              { ticker: 'NVDA', mentions: '45.2K', sentiment: 'bull', trend: '+12%' },
              { ticker: 'TSLA', mentions: '38.1K', sentiment: 'warn', trend: '-2%' },
              { ticker: 'PLTR', mentions: '21.5K', sentiment: 'bull', trend: '+18%' },
              { ticker: 'AAPL', mentions: '19.8K', sentiment: 'bear', trend: '-5%' },
            ].map((t) => (
              <div key={t.ticker} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-[14px] bg-${t.sentiment}/10 text-${t.sentiment}`}>
                    {t.ticker}
                  </div>
                  <div>
                    <div className="text-white text-[13px] font-bold flex items-center gap-2">
                      {t.mentions} Mentions
                      {t.sentiment === 'bull' ? <TrendingUp size={14} className="text-bull" /> : <TrendingDown size={14} className="text-bear" />}
                    </div>
                    <div className="text-[#94A3B8] text-[11px] font-mono">Past 24 hours</div>
                  </div>
                </div>
                <div className={`text-[13px] font-bold text-${t.sentiment}`}>{t.trend}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
