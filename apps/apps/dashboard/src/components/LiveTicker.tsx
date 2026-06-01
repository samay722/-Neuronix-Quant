'use client';

import { useWebSocket } from '@/context/WebSocketContext';
import { useEffect, useState } from 'react';

const MAJOR_INDICES = [
  { symbol: '^GSPC', name: 'S&P 500' },
  { symbol: '^DJI', name: 'DOW' },
  { symbol: '^IXIC', name: 'NASDAQ' },
  { symbol: '^RUT', name: 'RUSSELL' },
  { symbol: 'CL=F', name: 'CRUDE OIL' },
  { symbol: 'GC=F', name: 'GOLD' },
  { symbol: 'SI=F', name: 'SILVER' },
  { symbol: 'BTC-USD', name: 'BITCOIN' },
  { symbol: 'ETH-USD', name: 'ETHEREUM' },
  { symbol: 'SOL-USD', name: 'SOLANA' },
  { symbol: 'NVDA', name: 'NVIDIA' },
  { symbol: 'AAPL', name: 'APPLE' },
  { symbol: 'TSLA', name: 'TESLA' },
  { symbol: 'MSFT', name: 'MICROSOFT' },
];

export function LiveTicker() {
  const { quotes, subscribe } = useWebSocket();
  const [tickerItems, setTickerItems] = useState<any[]>([]);

  useEffect(() => {
    const symbols = MAJOR_INDICES.map(i => i.symbol);
    subscribe(symbols);
    
    // Create duplicated items for infinite scroll
    setTickerItems([...MAJOR_INDICES, ...MAJOR_INDICES, ...MAJOR_INDICES]);
  }, []);

  return (
    <div className="h-8 bg-[#020408] border-b border-white/5 flex items-center overflow-hidden shrink-0 relative shadow-[0_4px_10px_rgba(0,0,0,0.3)]">
      {/* Ticker label */}
      <div className="absolute left-0 z-10 h-full bg-[#020408] px-4 flex items-center border-r border-white/5 shadow-[4px_0_10px_rgba(0,0,0,0.5)]">
        <span className="text-[10px] font-bold text-sky uppercase tracking-[0.15em]">Markets</span>
      </div>

      {/* Scrolling Content */}
      <div className="flex animate-ticker pl-[120px]">
        {tickerItems.map((item, i) => {
          const q = quotes[item.symbol];
          const price = q?.price ?? null;
          const change = q?.change_pct ?? null;
          const isUp = (change ?? 0) >= 0;

          return (
            <div key={`${item.symbol}-${i}`} className="flex items-center gap-2 px-6 border-r border-white/5 whitespace-nowrap">
              <span className="text-[11px] font-semibold text-[#94A3B8] tracking-wider">{item.name}</span>
              {price === null ? (
                <span className="text-[11px] font-mono text-[#475569]">—</span>
              ) : (
                <>
                  <span className="text-[12px] font-mono font-bold text-white">
                    ${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className={`text-[11px] font-mono font-bold flex items-center gap-0.5 ${isUp ? 'text-bull' : 'text-bear'}`}>
                    {isUp ? '▲' : '▼'} {Math.abs(change ?? 0).toFixed(2)}%
                  </span>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
