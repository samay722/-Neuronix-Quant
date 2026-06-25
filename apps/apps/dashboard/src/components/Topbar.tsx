'use client';

import Link from 'next/link';
import { Search, Bell, Settings, Clock, Activity, TrendingUp, TrendingDown, Zap, Globe } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCommandPalette } from '@/context/CommandContext';

interface MiniQuote { symbol: string; change_pct: number; price: number; }

const TOPBAR_TICKERS = [
  { symbol: 'SPY', label: 'S&P' },
  { symbol: 'QQQ', label: 'QQQ' },
  { symbol: 'BTC-USD', label: 'BTC' },
  { symbol: 'GC=F', label: 'GOLD' },
  { symbol: 'DX-Y.NYB', label: 'DXY' },
];

function generateMockQuotes(): MiniQuote[] {
  return TOPBAR_TICKERS.map(t => ({
    symbol: t.symbol,
    change_pct: parseFloat(((Math.random() - 0.48) * 3).toFixed(2)),
    price: Math.random() * 500 + 100,
  }));
}

export function Topbar() {
  const [time, setTime] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [isMarketOpen, setIsMarketOpen] = useState(false);
  const [marketSession, setMarketSession] = useState<'PRE' | 'OPEN' | 'AFTER' | 'CLOSED'>('CLOSED');
  const [quotes, setQuotes] = useState<MiniQuote[]>(generateMockQuotes());
  const [notifications, setNotifications] = useState(3);
  const { openCommandPalette } = useCommandPalette();

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Convert to US Eastern time for market hours
      const estOffset = -5; // EST base
      const utcHour = now.getUTCHours() + estOffset;
      const hour = ((utcHour % 24) + 24) % 24;
      const minutes = now.getMinutes();
      const day = now.getDay();
      const isWeekday = day >= 1 && day <= 5;

      let session: typeof marketSession = 'CLOSED';
      if (isWeekday) {
        if (hour >= 4 && (hour < 9 || (hour === 9 && minutes < 30))) session = 'PRE';
        else if ((hour > 9 || (hour === 9 && minutes >= 30)) && hour < 16) session = 'OPEN';
        else if (hour >= 16 && hour < 20) session = 'AFTER';
      }
      setMarketSession(session);
      setIsMarketOpen(session === 'OPEN');

      setTime(now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setDate(now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    // Update quotes every 10s with simulated movements
    const quoteInterval = setInterval(() => setQuotes(generateMockQuotes()), 10000);

    return () => { clearInterval(interval); clearInterval(quoteInterval); };
  }, []);

  const sessionColors: Record<string, string> = {
    OPEN: 'text-bull border-bull/30 bg-bull/10',
    PRE: 'text-warn border-warn/30 bg-warn/10',
    AFTER: 'text-sky border-sky/30 bg-sky/10',
    CLOSED: 'text-[#64748B] border-white/10 bg-white/5',
  };
  const sessionLabels: Record<string, string> = {
    OPEN: '● US MARKET OPEN',
    PRE: '◐ PRE-MARKET',
    AFTER: '◑ AFTER HOURS',
    CLOSED: '○ MARKET CLOSED',
  };

  return (
    <header className="h-[64px] px-6 flex items-center justify-between sticky top-0 z-40 border-b border-white/5 bg-[#030712]/90 backdrop-blur-xl shadow-[0_1px_0_rgba(255,255,255,0.04)]">

      {/* LEFT — Search */}
      <div className="flex items-center gap-4">
        <div className="relative cursor-text" onClick={openCommandPalette}>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#475569]" size={14} />
          <div className="w-[300px] h-[36px] pl-9 pr-14 flex items-center rounded-lg bg-white/[0.04] border border-white/[0.06] text-[12px] text-[#475569] hover:bg-white/[0.06] hover:border-white/10 hover:text-[#64748B] transition-all cursor-text">
            Search tickers, news, strategies...
          </div>
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex gap-0.5 pointer-events-none">
            <kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] text-[10px] font-mono text-[#475569] border border-white/[0.08]">⌘</kbd>
            <kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] text-[10px] font-mono text-[#475569] border border-white/[0.08]">K</kbd>
          </div>
        </div>

        {/* Market Session Indicator */}
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-mono font-bold tracking-wider ${sessionColors[marketSession]}`}>
          {marketSession === 'OPEN' && <span className="w-1.5 h-1.5 rounded-full bg-bull animate-pulse" />}
          {sessionLabels[marketSession]}
        </div>

        {/* Mini Quote Bar */}
        <div className="hidden xl:flex items-center gap-3">
          {quotes.map((q, i) => {
            const ticker = TOPBAR_TICKERS[i];
            const isUp = q.change_pct >= 0;
            return (
              <div key={q.symbol} className="flex items-center gap-1.5 text-[11px] font-mono">
                <span className="text-[#475569] font-bold">{ticker.label}</span>
                <span className={`font-bold ${isUp ? 'text-bull' : 'text-bear'}`}>
                  {isUp ? '▲' : '▼'} {Math.abs(q.change_pct).toFixed(2)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT — Controls */}
      <div className="flex items-center gap-3">

        {/* Clock */}
        <div className="flex flex-col items-end">
          <div className="flex items-center gap-1.5 text-[13px] font-mono text-white/80 bg-white/[0.04] px-3 py-1.5 rounded-lg border border-white/[0.06]">
            <Clock size={12} className="text-sky" />
            <span className="font-bold tabular-nums">{time}</span>
            <span className="text-[#475569] text-[10px] font-bold">EST</span>
          </div>
          <div className="text-[10px] font-mono text-[#475569] mt-0.5 pr-1">{date}</div>
        </div>

        <div className="h-6 w-px bg-white/[0.06]" />

        {/* Actions */}
        <div className="flex items-center gap-1">
          {/* Notifications */}
          <Link
            href="/notifications"
            className="relative w-9 h-9 rounded-lg flex items-center justify-center text-[#64748B] hover:text-white hover:bg-white/[0.06] transition-all"
          >
            <Bell size={17} />
            {notifications > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[14px] h-[14px] rounded-full bg-sky text-[8px] font-bold text-white flex items-center justify-center px-0.5 shadow-[0_0_8px_rgba(14,165,233,0.6)]">
                {notifications}
              </span>
            )}
          </Link>

          {/* Settings */}
          <Link
            href="/settings"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#64748B] hover:text-white hover:bg-white/[0.06] transition-all"
          >
            <Settings size={17} />
          </Link>

          {/* Terminal indicator */}
          <div className="ml-1 flex items-center gap-1.5 px-3 py-1.5 bg-sky/5 border border-sky/10 rounded-lg">
            <div className="w-1.5 h-1.5 rounded-full bg-sky animate-pulse" />
            <span className="text-[10px] font-mono font-bold text-sky/80 tracking-widest">NQ-TERM</span>
          </div>
        </div>
      </div>
    </header>
  );
}
