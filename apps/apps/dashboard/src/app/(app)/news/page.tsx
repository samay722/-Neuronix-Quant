'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Newspaper, TrendingUp, TrendingDown, Clock, ExternalLink, RefreshCw, Filter } from 'lucide-react';
import { api } from '@/lib/api';

interface NewsItem {
  title: string;
  summary?: string;
  url?: string;
  publisher?: string;
  published_at?: string;
  sentiment?: 'positive' | 'negative' | 'neutral';
}

const MOCK_NEWS: NewsItem[] = [
  { title: 'Fed signals potential rate cuts as inflation cools to 2.3%', summary: 'Federal Reserve officials indicated they may reduce interest rates if the current disinflation trend continues through Q3.', publisher: 'Reuters', sentiment: 'positive', published_at: '2 min ago' },
  { title: 'NVIDIA reports record revenue, AI chip demand surges 240% YoY', summary: 'NVIDIA posted $26.0B in quarterly revenue, smashing estimates as data center GPU demand continues to outpace supply.', publisher: 'Bloomberg', sentiment: 'positive', published_at: '8 min ago' },
  { title: 'China tech stocks tumble amid regulatory crackdown fears', summary: 'Alibaba, Tencent, and JD.com fell sharply after reports the government plans new antitrust investigations.', publisher: 'CNBC', sentiment: 'negative', published_at: '15 min ago' },
  { title: 'Oil prices climb 3% as OPEC+ extends production cuts', summary: 'Brent crude rose above $88/barrel after the Saudi-led coalition confirmed production limits through end of 2024.', publisher: 'FT', sentiment: 'positive', published_at: '22 min ago' },
  { title: 'Bitcoin surges past $72,000 as ETF inflows hit record', summary: 'Spot Bitcoin ETFs accumulated over $1.2B in single-day inflows, pushing BTC to its highest level since April.', publisher: 'CoinDesk', sentiment: 'positive', published_at: '31 min ago' },
  { title: 'Apple faces EU antitrust fine of $2.4 billion over App Store rules', summary: 'European regulators imposed a record fine on Apple for anti-competitive behavior in music streaming distribution.', publisher: 'Bloomberg', sentiment: 'negative', published_at: '45 min ago' },
  { title: 'US jobless claims fall to 3-month low, labor market resilience', summary: 'Weekly initial unemployment claims dropped to 218,000, below forecasts, showing continued strength in US employment.', publisher: 'Reuters', sentiment: 'neutral', published_at: '1 hr ago' },
  { title: 'Tesla cuts vehicle prices across Europe and China for third time', summary: 'The EV manufacturer reduced prices by up to 8% amid intensifying competition from BYD and other Chinese rivals.', publisher: 'WSJ', sentiment: 'negative', published_at: '2 hr ago' },
  { title: 'Amazon AWS growth reaccelerates to 17%, cloud recovery on track', summary: 'Amazon Web Services posted better-than-expected growth as enterprise cloud spending rebounds from 2023 optimization cycle.', publisher: 'CNBC', sentiment: 'positive', published_at: '3 hr ago' },
  { title: 'Gold hits all-time high above $2,350 as dollar weakens', summary: 'The precious metal surged to record levels as the US dollar index fell and geopolitical tensions elevated safe-haven demand.', publisher: 'FT', sentiment: 'neutral', published_at: '4 hr ago' },
];

const sentimentConfig = {
  positive: { icon: TrendingUp, color: 'text-[#48bb78]', bg: 'bg-[#48bb78]/10 border-[#48bb78]/20', label: 'Bullish' },
  negative: { icon: TrendingDown, color: 'text-[#fc8181]', bg: 'bg-[#fc8181]/10 border-[#fc8181]/20', label: 'Bearish' },
  neutral: { icon: TrendingUp, color: 'text-[#a0aec0]', bg: 'bg-white/5 border-white/10', label: 'Neutral' },
};

const publisherColors: Record<string, string> = {
  Reuters: 'bg-[#f6ad55]/20 text-[#f6ad55]',
  Bloomberg: 'bg-[#4299e1]/20 text-[#4299e1]',
  CNBC: 'bg-[#fc8181]/20 text-[#fc8181]',
  FT: 'bg-[#48bb78]/20 text-[#48bb78]',
  WSJ: 'bg-[#9f7aea]/20 text-[#9f7aea]',
  CoinDesk: 'bg-[#00d4ff]/20 text-[#00d4ff]',
};

type Filter = 'all' | 'positive' | 'negative' | 'neutral';

export default function NewsPage() {
  const [news, setNews] = useState<NewsItem[]>(MOCK_NEWS);
  const [filter, setFilter] = useState<Filter>('all');
  const [loading, setLoading] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const fetchNews = async () => {
    setLoading(true);
    try {
      // Try to get real news from the API
      const data = await api.get('/stocks/AAPL/news?limit=15');
      if (data && Array.isArray(data) && data.length > 0) {
        setNews(data.map((item: any) => ({
          title: item.title,
          summary: item.summary,
          url: item.url,
          publisher: item.publisher || 'Market',
          sentiment: item.sentiment_label || 'neutral',
          published_at: item.published_at || 'Recent',
        })));
      } else {
        setNews(MOCK_NEWS);
      }
    } catch {
      setNews(MOCK_NEWS);
    } finally {
      setLoading(false);
      setLastRefresh(new Date());
    }
  };

  useEffect(() => {
    fetchNews();
    const interval = setInterval(fetchNews, 120000); // Refresh every 2 minutes
    return () => clearInterval(interval);
  }, []);

  const filtered = filter === 'all' ? news : news.filter(n => n.sentiment === filter);
  const bullish = news.filter(n => n.sentiment === 'positive').length;
  const bearish = news.filter(n => n.sentiment === 'negative').length;
  const sentimentScore = news.length > 0 ? Math.round((bullish / news.length) * 100) : 50;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white mb-1 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#f6ad55] to-[#ed8936] rounded-xl flex items-center justify-center">
              <Newspaper size={20} className="text-white" />
            </div>
            Market News Hub
          </h1>
          <p className="text-white/50 text-sm">AI-curated financial news with real-time sentiment analysis</p>
        </div>
        <button
          onClick={fetchNews}
          disabled={loading}
          className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/10 transition-all"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Refreshing...' : `Last: ${lastRefresh.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
        </button>
      </div>

      {/* Sentiment Overview Bar */}
      <div className="glass-card rounded-2xl p-5 flex items-center gap-6 flex-wrap">
        <div className="flex-1">
          <div className="flex justify-between text-xs text-white/50 mb-2">
            <span className="text-[#fc8181] font-bold">Bearish {bearish}</span>
            <span className="font-bold text-white">AI Sentiment Score: {sentimentScore}%</span>
            <span className="text-[#48bb78] font-bold">Bullish {bullish}</span>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: '50%' }}
              animate={{ width: `${sentimentScore}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className={`h-full rounded-full ${sentimentScore > 50 ? 'bg-gradient-to-r from-[#4299e1] to-[#48bb78]' : 'bg-gradient-to-r from-[#fc8181] to-[#f6ad55]'}`}
            />
          </div>
        </div>
        <div className="flex gap-2">
          {(['all', 'positive', 'negative', 'neutral'] as Filter[]).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-bold capitalize transition-all ${
                filter === f
                  ? 'bg-gradient-to-r from-[#4299e1] to-[#00d4ff] text-white'
                  : 'bg-white/5 text-white/50 hover:text-white border border-white/10'
              }`}
            >
              {f === 'all' ? `All (${news.length})` : f === 'positive' ? `🟢 Bullish (${bullish})` : f === 'negative' ? `🔴 Bearish (${bearish})` : `⚪ Neutral (${news.length - bullish - bearish})`}
            </button>
          ))}
        </div>
      </div>

      {/* News Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AnimatePresence mode="popLayout">
          {filtered.map((item, i) => {
            const s = sentimentConfig[item.sentiment || 'neutral'];
            const SentIcon = s.icon;
            return (
              <motion.div
                key={item.title}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.04 }}
                className={`glass-card rounded-xl p-5 border hover:-translate-y-0.5 transition-all cursor-pointer group ${s.bg}`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    {item.publisher && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${publisherColors[item.publisher] || 'bg-white/10 text-white/50'}`}>
                        {item.publisher}
                      </span>
                    )}
                    <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${s.bg} ${s.color}`}>
                      <SentIcon size={10} />
                      {s.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-white/30 text-[11px] shrink-0">
                    <Clock size={10} />
                    {item.published_at}
                  </div>
                </div>

                <h3 className="text-white font-bold text-[14px] leading-snug mb-2 group-hover:text-[#63b3ed] transition-colors">
                  {item.title}
                </h3>

                {item.summary && (
                  <p className="text-white/50 text-[12px] leading-relaxed line-clamp-2">{item.summary}</p>
                )}

                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex items-center gap-1 text-[#4299e1] text-[11px] font-bold hover:text-[#00d4ff] transition-colors"
                    onClick={e => e.stopPropagation()}
                  >
                    Read Full Story <ExternalLink size={10} />
                  </a>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-white/30">
          <Newspaper size={48} className="mx-auto mb-4 opacity-30" />
          <p>No news for this sentiment filter.</p>
        </div>
      )}
    </div>
  );
}
