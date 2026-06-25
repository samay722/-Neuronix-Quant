'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Search, Download } from 'lucide-react';

export default function ResearchPage() {
  const [symbol, setSymbol] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<{ report: any; health: any } | null>(null);

  const handleSearch = async () => {
    if (!symbol) return;
    setLoading(true);
    try {
      const [report, health] = await Promise.all([
        api.get(`/stocks/${symbol}/report`),
        api.get(`/analysis/${symbol}/score`)
      ]);
      setData({ report, health });
    } catch (error: any) {
      alert(error.detail || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 fade-in duration-500">
      <div className="mb-6">
        <h2 className="text-[22px] font-bold">Stock Research</h2>
        <p className="text-[#a0aec0] text-[13px] mt-1">Comprehensive fundamental, technical & sentiment analysis</p>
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
                placeholder="Enter ticker symbol (e.g., AAPL, NVDA)" 
                className="w-full bg-transparent border-none outline-none text-[#f0f4ff] py-3.5"
              />
            </div>
            <button 
              onClick={handleSearch}
              disabled={loading}
              className="bg-gradient-2 px-8 rounded-lg text-white font-semibold text-[15px] shadow-[0_4px_16px_rgba(66,153,225,0.3)] hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
            >
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>
        </CardBody>
      </Card>

      {data && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card>
            <CardBody>
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-extrabold text-white">{data.report.company?.company_name || symbol}</h3>
                  <div className="flex gap-3 items-center mt-2">
                    <span className="font-mono text-[#63b3ed] text-lg font-bold">{symbol}</span>
                    <Badge variant="sky">{data.report.company?.sector || 'N/A'}</Badge>
                  </div>
                </div>
                <div className="text-right flex flex-col items-end">
                  <div className="text-[28px] font-mono font-extrabold text-[#4299e1]">
                    ${data.report.company?.price?.toLocaleString() || '—'}
                  </div>
                  <div className="text-[13px] text-[#a0aec0] mt-1 mb-3">
                    Mkt Cap: ${((data.report.company?.market_cap || 0) / 1e9).toFixed(2)}B
                  </div>
                  <button 
                    onClick={() => {
                      const baseUrl = process.env.NEXT_PUBLIC_API_URL || '/api';
                      window.open(`${baseUrl}/reports/${symbol}/pdf`, '_blank');
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-sky/10 to-purple/10 text-white hover:from-sky/20 hover:to-purple/20 border border-white/10 rounded-lg text-[13px] font-bold transition-all shadow-sm"
                  >
                    <Download size={16} className="text-sky" /> AI Institutional Report (PDF)
                  </button>
                </div>
              </div>
            </CardBody>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="🏥 Health Score" />
              <CardBody>
                <div className="flex items-center gap-8">
                  <div className="relative w-[110px] h-[110px] rounded-full flex flex-col items-center justify-center shrink-0" 
                    style={{ 
                      background: `conic-gradient(${data.health.score >= 65 ? '#48bb78' : data.health.score >= 45 ? '#f6ad55' : '#fc8181'} ${(data.health.score / 100) * 360}deg, rgba(255,255,255,0.06) 0deg)`
                    }}
                  >
                    <div className="absolute inset-[6px] bg-[#0c142d] rounded-full flex flex-col items-center justify-center">
                      <div className="text-[32px] font-extrabold font-mono leading-none">{data.health.score}</div>
                      <div className="text-[10px] text-[#a0aec0] uppercase tracking-widest mt-1">/ 100</div>
                    </div>
                  </div>
                  <div className="flex-1">
                    <Badge variant={
                      data.health.rating === 'Strong Buy' ? 'bull' : 
                      data.health.rating === 'Buy' ? 'sky' : 
                      data.health.rating === 'Hold' ? 'warn' : 
                      data.health.rating === 'Sell' ? 'warn' : 'bear'
                    }>
                      {data.health.rating}
                    </Badge>
                    <div className="text-[11px] text-[#a0aec0] mt-1.5 mb-4">Overall Rating</div>
                    
                    <div className="space-y-3">
                      {Object.entries(data.health.breakdown || {}).map(([key, val]: [string, any]) => (
                        <div key={key}>
                          <div className="flex justify-between text-[11px] mb-1.5">
                            <span className="text-[#a0aec0] capitalize">{key}</span>
                            <span className="font-mono">{val.score}/{val.max}</span>
                          </div>
                          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-2 rounded-full" style={{ width: `${(val.score / val.max) * 100}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="📈 Technical Indicators" />
              <CardBody>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    ['Price', data.report.technicals?.price ? `$${data.report.technicals.price.toFixed(2)}` : '—'],
                    ['RSI (14)', data.report.technicals?.rsi?.toFixed(2) || '—'],
                    ['SMA 50', data.report.technicals?.sma50 ? `$${data.report.technicals.sma50.toFixed(2)}` : '—'],
                    ['SMA 200', data.report.technicals?.sma200 ? `$${data.report.technicals.sma200.toFixed(2)}` : '—'],
                    ['MACD', data.report.technicals?.macd?.toFixed(4) || '—'],
                    ['Signal', data.report.technicals?.rsi > 70 ? '⚠️ Overbought' : data.report.technicals?.rsi < 30 ? '💡 Oversold' : '✅ Neutral']
                  ].map(([label, val]) => (
                    <div key={label} className="bg-white/5 rounded-lg p-3">
                      <div className="text-[11px] text-[#a0aec0] mb-1">{label}</div>
                      <div className="font-mono font-semibold">{val}</div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          </div>

          <Card>
            <CardHeader 
              title="📰 News Sentiment" 
              action={
                <Badge variant={
                  data.report.sentiment?.overall_sentiment === 'Bullish' ? 'bull' : 
                  data.report.sentiment?.overall_sentiment === 'Bearish' ? 'bear' : 'warn'
                }>
                  {data.report.sentiment?.overall_sentiment || '—'}
                </Badge>
              }
            />
            <CardBody>
              <div className="divide-y divide-white/5">
                {(data.report.sentiment?.articles || []).slice(0, 5).map((a: any, i: number) => (
                  <div key={i} className="py-3 flex justify-between items-center gap-4">
                    <div className="text-[13px] flex-1 truncate">{a.title}</div>
                    <Badge variant={a.score > 0.2 ? 'bull' : a.score < -0.2 ? 'bear' : 'warn'}>
                      {a.score > 0.2 ? 'Bullish' : a.score < -0.2 ? 'Bearish' : 'Neutral'}
                    </Badge>
                  </div>
                ))}
                {(!data.report.sentiment?.articles || data.report.sentiment.articles.length === 0) && (
                  <div className="text-[#a0aec0] text-sm">No recent news available.</div>
                )}
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}
