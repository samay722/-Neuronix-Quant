'use client';

import { useEffect, useState, useRef } from 'react';
import { TrendingUp, TrendingDown, Globe, RefreshCw } from 'lucide-react';

interface CountryMarket {
  code: string;
  name: string;
  index: string;
  change_pct: number;
  price?: number;
  flag: string;
  region: string;
}

// Simulated live global market data (updated every 10s in real apps via /market endpoint)
const GLOBAL_MARKETS: CountryMarket[] = [
  { code: 'US',  name: 'United States', index: 'S&P 500',   change_pct: 0,   flag: '🇺🇸', region: 'Americas' },
  { code: 'GB',  name: 'United Kingdom',index: 'FTSE 100',  change_pct: 0,   flag: '🇬🇧', region: 'Europe' },
  { code: 'DE',  name: 'Germany',       index: 'DAX',       change_pct: 0,   flag: '🇩🇪', region: 'Europe' },
  { code: 'FR',  name: 'France',        index: 'CAC 40',    change_pct: 0,   flag: '🇫🇷', region: 'Europe' },
  { code: 'JP',  name: 'Japan',         index: 'Nikkei',    change_pct: 0,   flag: '🇯🇵', region: 'Asia' },
  { code: 'CN',  name: 'China',         index: 'SSE Comp',  change_pct: 0,   flag: '🇨🇳', region: 'Asia' },
  { code: 'IN',  name: 'India',         index: 'Nifty 50',  change_pct: 0,   flag: '🇮🇳', region: 'Asia' },
  { code: 'AU',  name: 'Australia',     index: 'ASX 200',   change_pct: 0,   flag: '🇦🇺', region: 'Asia-Pacific' },
  { code: 'BR',  name: 'Brazil',        index: 'Bovespa',   change_pct: 0,   flag: '🇧🇷', region: 'Americas' },
  { code: 'CA',  name: 'Canada',        index: 'TSX',       change_pct: 0,   flag: '🇨🇦', region: 'Americas' },
  { code: 'KR',  name: 'South Korea',   index: 'KOSPI',     change_pct: 0,   flag: '🇰🇷', region: 'Asia' },
  { code: 'HK',  name: 'Hong Kong',     index: 'Hang Seng', change_pct: 0,   flag: '🇭🇰', region: 'Asia' },
  { code: 'SG',  name: 'Singapore',     index: 'STI',       change_pct: 0,   flag: '🇸🇬', region: 'Asia-Pacific' },
  { code: 'ZA',  name: 'South Africa',  index: 'JSE',       change_pct: 0,   flag: '🇿🇦', region: 'Africa' },
  { code: 'MX',  name: 'Mexico',        index: 'IPC',       change_pct: 0,   flag: '🇲🇽', region: 'Americas' },
  { code: 'IT',  name: 'Italy',         index: 'FTSE MIB',  change_pct: 0,   flag: '🇮🇹', region: 'Europe' },
  { code: 'ES',  name: 'Spain',         index: 'IBEX 35',   change_pct: 0,   flag: '🇪🇸', region: 'Europe' },
  { code: 'CH',  name: 'Switzerland',   index: 'SMI',       change_pct: 0,   flag: '🇨🇭', region: 'Europe' },
  { code: 'NL',  name: 'Netherlands',   index: 'AEX',       change_pct: 0,   flag: '🇳🇱', region: 'Europe' },
  { code: 'SA',  name: 'Saudi Arabia',  index: 'Tadawul',   change_pct: 0,   flag: '🇸🇦', region: 'Middle East' },
];

// Yahoo Finance ticker symbols mapped to country codes
const TICKER_MAP: Record<string, string> = {
  'US': '^GSPC', 'GB': '^FTSE', 'DE': '^GDAXI', 'FR': '^FCHI',
  'JP': '^N225', 'CN': '000001.SS', 'IN': '^NSEI', 'AU': '^AXJO',
  'BR': '^BVSP', 'CA': '^GSPTSE', 'KR': '^KS11', 'HK': '^HSI',
  'SG': '^STI', 'ZA': '^J203.JO', 'MX': '^MXX', 'IT': 'FTSEMIB.MI',
  'ES': '^IBEX', 'CH': '^SSMI', 'NL': '^AEX', 'SA': '^TASI.SR',
};

function generateLiveData(): CountryMarket[] {
  // Simulate realistic market movements with some correlation
  const globalBias = (Math.random() - 0.48) * 2; // slight bullish bias
  return GLOBAL_MARKETS.map(m => ({
    ...m,
    change_pct: parseFloat((globalBias + (Math.random() - 0.5) * 3).toFixed(2)),
    price: Math.random() * 5000 + 500,
  }));
}

function getHeatColor(pct: number): { bg: string; glow: string; text: string } {
  if (pct >= 2)   return { bg: 'rgba(16,185,129,0.85)',  glow: 'rgba(16,185,129,0.5)',  text: '#10B981' };
  if (pct >= 0.5) return { bg: 'rgba(16,185,129,0.55)',  glow: 'rgba(16,185,129,0.25)', text: '#10B981' };
  if (pct >= 0)   return { bg: 'rgba(16,185,129,0.25)',  glow: 'rgba(16,185,129,0.1)',  text: '#6EE7B7' };
  if (pct >= -0.5)return { bg: 'rgba(239,68,68,0.25)',   glow: 'rgba(239,68,68,0.1)',   text: '#FCA5A5' };
  if (pct >= -2)  return { bg: 'rgba(239,68,68,0.55)',   glow: 'rgba(239,68,68,0.25)',  text: '#EF4444' };
  return             { bg: 'rgba(239,68,68,0.85)',   glow: 'rgba(239,68,68,0.5)',   text: '#EF4444' };
}

// Simplified geographic positions on a flat map (normalized 0–1)
const COUNTRY_POSITIONS: Record<string, { x: number; y: number }> = {
  'US': { x: 0.18, y: 0.38 }, 'CA': { x: 0.17, y: 0.25 },
  'BR': { x: 0.27, y: 0.65 }, 'MX': { x: 0.16, y: 0.47 },
  'GB': { x: 0.44, y: 0.27 }, 'DE': { x: 0.49, y: 0.30 },
  'FR': { x: 0.46, y: 0.33 }, 'IT': { x: 0.49, y: 0.37 },
  'ES': { x: 0.44, y: 0.37 }, 'CH': { x: 0.48, y: 0.33 },
  'NL': { x: 0.47, y: 0.28 }, 'SA': { x: 0.57, y: 0.45 },
  'ZA': { x: 0.52, y: 0.73 }, 'IN': { x: 0.68, y: 0.47 },
  'CN': { x: 0.74, y: 0.38 }, 'JP': { x: 0.83, y: 0.35 },
  'KR': { x: 0.81, y: 0.37 }, 'HK': { x: 0.77, y: 0.44 },
  'SG': { x: 0.76, y: 0.58 }, 'AU': { x: 0.82, y: 0.72 },
};

export function GlobalMarketGlobe() {
  const [markets, setMarkets] = useState<CountryMarket[]>(generateLiveData());
  const [hoveredCountry, setHoveredCountry] = useState<CountryMarket | null>(null);
  const [lastUpdated, setLastUpdated] = useState('');
  const [loading, setLoading] = useState(false);
  const [tooltip, setTooltip] = useState<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const refresh = async () => {
    setLoading(true);
    // Try to fetch real data; fall back to simulated
    try {
      const tickers = Object.values(TICKER_MAP).join(',');
      const res = await fetch(`/api/stocks/batch?symbols=${tickers}&fields=price,change_pct`);
      if (res.ok) {
        const data = await res.json();
        setMarkets(prev => prev.map(m => {
          const ticker = TICKER_MAP[m.code];
          const quote = data[ticker];
          if (quote) return { ...m, change_pct: quote.change_pct ?? m.change_pct, price: quote.price };
          return m;
        }));
      } else {
        setMarkets(generateLiveData());
      }
    } catch {
      setMarkets(generateLiveData());
    }
    setLastUpdated(new Date().toLocaleTimeString());
    setLoading(false);
  };

  useEffect(() => {
    setLastUpdated(new Date().toLocaleTimeString());
    const interval = setInterval(() => {
      setMarkets(generateLiveData());
      setLastUpdated(new Date().toLocaleTimeString());
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const sorted = [...markets].sort((a, b) => b.change_pct - a.change_pct);
  const topGainers = sorted.slice(0, 3);
  const topLosers = sorted.slice(-3).reverse();

  const containerW = 780;
  const containerH = 400;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[rgba(6,182,212,0.15)] flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.2)]">
            <Globe size={16} className="text-cyan" />
          </div>
          <div>
            <div className="text-[14px] font-bold text-white">Global Market Heatmap</div>
            <div className="text-[11px] font-mono text-[#64748B]">Live index performance by region</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdated && <span className="text-[11px] font-mono text-[#475569]">Updated: {lastUpdated}</span>}
          <button
            onClick={refresh}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-[#94A3B8] hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg transition-all disabled:opacity-50"
          >
            <RefreshCw size={11} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Map + Legend */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        {/* World Map */}
        <div
          ref={containerRef}
          className="xl:col-span-3 relative bg-[#020a18] rounded-2xl border border-white/5 overflow-hidden"
          style={{ minHeight: '320px' }}
        >
          {/* Grid lines */}
          <svg className="absolute inset-0 w-full h-full opacity-[0.04]" preserveAspectRatio="xMidYMid meet">
            {Array.from({ length: 9 }).map((_, i) => (
              <line key={`v${i}`} x1={`${(i + 1) * 10}%`} y1="0" x2={`${(i + 1) * 10}%`} y2="100%" stroke="white" strokeWidth="0.5" />
            ))}
            {Array.from({ length: 5 }).map((_, i) => (
              <line key={`h${i}`} x1="0" y1={`${(i + 1) * 16.66}%`} x2="100%" y2={`${(i + 1) * 16.66}%`} stroke="white" strokeWidth="0.5" />
            ))}
          </svg>

          {/* Equator line */}
          <div className="absolute w-full h-px bg-white/5 top-[45%]" />
          <div className="absolute left-2 text-[9px] font-mono text-[#1E293B]" style={{ top: '43%' }}>EQUATOR</div>

          {/* Country Bubbles */}
          <div className="absolute inset-0">
            {markets.map((market) => {
              const pos = COUNTRY_POSITIONS[market.code];
              if (!pos) return null;
              const colors = getHeatColor(market.change_pct);
              const isHovered = hoveredCountry?.code === market.code;
              const size = isHovered ? 52 : 42;

              return (
                <div
                  key={market.code}
                  className="absolute cursor-pointer transition-all duration-300"
                  style={{
                    left: `${pos.x * 100}%`,
                    top: `${pos.y * 100}%`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: isHovered ? 20 : 10,
                  }}
                  onMouseEnter={(e) => {
                    setHoveredCountry(market);
                    const rect = containerRef.current?.getBoundingClientRect();
                    if (rect) setTooltip({ x: e.clientX - rect.left, y: e.clientY - rect.top });
                  }}
                  onMouseLeave={() => { setHoveredCountry(null); setTooltip(null); }}
                  onMouseMove={(e) => {
                    const rect = containerRef.current?.getBoundingClientRect();
                    if (rect) setTooltip({ x: e.clientX - rect.left, y: e.clientY - rect.top });
                  }}
                >
                  {/* Pulse ring */}
                  {isHovered && (
                    <div
                      className="absolute inset-0 rounded-full animate-ping"
                      style={{
                        background: 'transparent',
                        border: `2px solid ${colors.text}`,
                        opacity: 0.4,
                        width: size + 14,
                        height: size + 14,
                        top: -7,
                        left: -7,
                      }}
                    />
                  )}
                  {/* Main bubble */}
                  <div
                    className="rounded-full flex flex-col items-center justify-center transition-all duration-300"
                    style={{
                      width: size,
                      height: size,
                      background: colors.bg,
                      boxShadow: isHovered
                        ? `0 0 24px ${colors.glow}, 0 0 8px ${colors.glow}`
                        : `0 0 10px ${colors.glow}`,
                      border: `1px solid ${colors.text}40`,
                    }}
                  >
                    <span className="text-[10px] leading-none">{market.flag}</span>
                    <span className="text-[9px] font-mono font-bold mt-0.5" style={{ color: colors.text }}>
                      {market.change_pct >= 0 ? '+' : ''}{market.change_pct.toFixed(1)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tooltip */}
          {hoveredCountry && tooltip && (
            <div
              className="absolute z-30 pointer-events-none"
              style={{
                left: Math.min(tooltip.x + 12, containerW - 200),
                top: Math.max(tooltip.y - 80, 8),
              }}
            >
              <div className="bg-[#0a1628] border border-white/10 rounded-xl p-3 shadow-2xl min-w-[160px] backdrop-blur-xl">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[16px]">{hoveredCountry.flag}</span>
                  <div>
                    <div className="text-[12px] font-bold text-white">{hoveredCountry.name}</div>
                    <div className="text-[10px] text-[#64748B] font-mono">{hoveredCountry.index}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-[#64748B]">Change</span>
                  <span
                    className="text-[14px] font-bold font-mono"
                    style={{ color: getHeatColor(hoveredCountry.change_pct).text }}
                  >
                    {hoveredCountry.change_pct >= 0 ? '+' : ''}{hoveredCountry.change_pct.toFixed(2)}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(Math.abs(hoveredCountry.change_pct) * 15, 100)}%`,
                      background: getHeatColor(hoveredCountry.change_pct).text,
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Legend */}
          <div className="absolute bottom-3 left-3 flex items-center gap-2">
            <div className="flex items-center gap-1">
              {[
                { label: '>+2%', bg: 'rgba(16,185,129,0.85)' },
                { label: '+0.5%', bg: 'rgba(16,185,129,0.45)' },
                { label: '0%', bg: 'rgba(16,185,129,0.2)' },
                { label: '-0.5%', bg: 'rgba(239,68,68,0.2)' },
                { label: '-2%', bg: 'rgba(239,68,68,0.55)' },
                { label: '<-2%', bg: 'rgba(239,68,68,0.85)' },
              ].map(l => (
                <div key={l.label} className="flex flex-col items-center gap-0.5">
                  <div className="w-4 h-4 rounded-sm" style={{ background: l.bg }} />
                  <span className="text-[8px] font-mono text-[#475569]">{l.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Simulated badge */}
          <div className="absolute top-2 right-2 px-2 py-0.5 bg-[#0a1628] border border-warn/20 rounded-md">
            <span className="text-[9px] font-mono text-warn">SIMULATED</span>
          </div>
        </div>

        {/* Side panel */}
        <div className="flex flex-col gap-3">
          {/* Top Gainers */}
          <div className="flex-1 bg-[#020a18] rounded-xl border border-white/5 p-3">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={13} className="text-bull" />
              <span className="text-[11px] font-bold text-white uppercase tracking-wider">Top Gainers</span>
            </div>
            <div className="space-y-2">
              {topGainers.map(m => (
                <div key={m.code} className="flex items-center justify-between p-2 rounded-lg bg-bull/5 border border-bull/10">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px]">{m.flag}</span>
                    <div>
                      <div className="text-[11px] font-bold text-white">{m.name}</div>
                      <div className="text-[9px] text-[#64748B] font-mono">{m.index}</div>
                    </div>
                  </div>
                  <span className="text-[12px] font-mono font-bold text-bull">+{m.change_pct.toFixed(2)}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Losers */}
          <div className="flex-1 bg-[#020a18] rounded-xl border border-white/5 p-3">
            <div className="flex items-center gap-2 mb-3">
              <TrendingDown size={13} className="text-bear" />
              <span className="text-[11px] font-bold text-white uppercase tracking-wider">Top Losers</span>
            </div>
            <div className="space-y-2">
              {topLosers.map(m => (
                <div key={m.code} className="flex items-center justify-between p-2 rounded-lg bg-bear/5 border border-bear/10">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px]">{m.flag}</span>
                    <div>
                      <div className="text-[11px] font-bold text-white">{m.name}</div>
                      <div className="text-[9px] text-[#64748B] font-mono">{m.index}</div>
                    </div>
                  </div>
                  <span className="text-[12px] font-mono font-bold text-bear">{m.change_pct.toFixed(2)}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Regional Summary */}
          <div className="bg-[#020a18] rounded-xl border border-white/5 p-3">
            <div className="text-[10px] font-bold text-[#475569] uppercase tracking-wider mb-2">Regional Avg</div>
            {['Americas', 'Europe', 'Asia', 'Asia-Pacific', 'Middle East', 'Africa'].map(region => {
              const regionMarkets = markets.filter(m => m.region === region);
              if (regionMarkets.length === 0) return null;
              const avg = regionMarkets.reduce((s, m) => s + m.change_pct, 0) / regionMarkets.length;
              const color = getHeatColor(avg).text;
              return (
                <div key={region} className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] text-[#64748B]">{region}</span>
                  <span className="text-[10px] font-mono font-bold" style={{ color }}>
                    {avg >= 0 ? '+' : ''}{avg.toFixed(2)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* All Countries Table */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2">
        {markets.map(m => {
          const colors = getHeatColor(m.change_pct);
          return (
            <div
              key={m.code}
              className="flex items-center justify-between px-3 py-2 rounded-lg border transition-all hover:scale-[1.02]"
              style={{
                background: colors.bg.replace('0.85)', '0.08)').replace('0.55)', '0.06)').replace('0.25)', '0.04)'),
                borderColor: `${colors.text}20`,
              }}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-[12px]">{m.flag}</span>
                <div>
                  <div className="text-[10px] font-bold text-white">{m.code}</div>
                  <div className="text-[9px] text-[#64748B] font-mono">{m.index}</div>
                </div>
              </div>
              <span className="text-[11px] font-mono font-bold" style={{ color: colors.text }}>
                {m.change_pct >= 0 ? '+' : ''}{m.change_pct.toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
