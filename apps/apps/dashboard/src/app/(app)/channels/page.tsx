'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tv, Radio, Volume2, VolumeX, ExternalLink, Activity } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardBody } from '@/components/ui/Card';

interface Channel {
  id: string;
  name: string;
  description: string;
  embedUrl: string;
  category: string;
  isLive: boolean;
  viewers?: string;
  glowColor: 'sky' | 'purple' | 'bull' | 'warn';
}

const channels: Channel[] = [
  {
    id: 'sky-news',
    name: 'Sky News Live',
    description: 'Global financial news, markets, and breaking events.',
    embedUrl: 'https://www.youtube.com/embed/9Auq9mYxFEE?autoplay=1&mute=1',
    category: 'Finance',
    isLive: true,
    viewers: '42K',
    glowColor: 'sky',
  },
  {
    id: 'abc-news',
    name: 'ABC News Live',
    description: 'Breaking business news, market data, and analysis.',
    embedUrl: 'https://www.youtube.com/embed/vwC36rTUREs?autoplay=1&mute=1',
    category: 'Finance',
    isLive: true,
    viewers: '89K',
    glowColor: 'purple',
  },
  {
    id: 'nbc-news',
    name: 'NBC News NOW',
    description: 'Stock market live stream with real-time data.',
    embedUrl: 'https://www.youtube.com/embed/hprT6ozetQQ?autoplay=1&mute=1',
    category: 'Finance',
    isLive: true,
    viewers: '31K',
    glowColor: 'bull',
  },
  {
    id: 'al-jazeera',
    name: 'Al Jazeera English',
    description: 'Real-time financial market news and analysis.',
    embedUrl: 'https://www.youtube.com/embed/gCNeDWCI0vo?autoplay=1&mute=1',
    category: 'Markets',
    isLive: true,
    viewers: '12K',
    glowColor: 'warn',
  },
  {
    id: 'dw-news',
    name: 'DW News',
    description: 'Authoritative international business and financial news.',
    embedUrl: 'https://www.youtube.com/embed/LuKwFajn37U?autoplay=1&mute=1',
    category: 'News',
    isLive: true,
    viewers: '28K',
    glowColor: 'sky',
  },
];

const categories = ['All', 'Finance', 'Markets', 'News'];

export default function ChannelsPage() {
  const [activeChannel, setActiveChannel] = useState<Channel>(channels[2]); // NBC News as default
  const [muted, setMuted] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredChannels = activeCategory === 'All'
    ? channels
    : channels.filter(c => c.category === activeCategory);

  const embedUrl = muted
    ? activeChannel.embedUrl
    : activeChannel.embedUrl.replace('mute=1', 'mute=0');

  const getGlowBg = (color: string) => {
    switch (color) {
      case 'sky': return 'bg-[rgba(14,165,233,0.15)] text-[#0EA5E9] shadow-[0_0_15px_rgba(14,165,233,0.2)]';
      case 'purple': return 'bg-[rgba(139,92,246,0.15)] text-[#8B5CF6] shadow-[0_0_15px_rgba(139,92,246,0.2)]';
      case 'bull': return 'bg-[rgba(16,185,129,0.15)] text-[#10B981] shadow-[0_0_15px_rgba(16,185,129,0.2)]';
      case 'warn': return 'bg-[rgba(245,158,11,0.15)] text-[#F59E0B] shadow-[0_0_15px_rgba(245,158,11,0.2)]';
      default: return 'bg-white/10 text-white';
    }
  };

  const getActiveBorder = (color: string) => {
    switch (color) {
      case 'sky': return 'border-[#0EA5E9]/40 bg-[rgba(14,165,233,0.08)]';
      case 'purple': return 'border-[#8B5CF6]/40 bg-[rgba(139,92,246,0.08)]';
      case 'bull': return 'border-[#10B981]/40 bg-[rgba(16,185,129,0.08)]';
      case 'warn': return 'border-[#F59E0B]/40 bg-[rgba(245,158,11,0.08)]';
      default: return 'border-white/20 bg-white/5';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[24px] font-extrabold text-white mb-2 flex items-center gap-3">
            <div className="w-10 h-10 bg-[rgba(14,165,233,0.15)] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(14,165,233,0.2)]">
              <Tv size={20} className="text-sky" />
            </div>
            Institutional Live Feeds
          </h1>
          <p className="text-[#94A3B8] text-[13px] font-mono">Real-time financial news streams from global networks</p>
        </div>
        <div className="flex items-center gap-2 bg-white/5 border border-white/5 px-4 py-2 rounded-xl">
          <Badge variant="bull" animated>LIVE</Badge>
          <span className="text-[12px] font-mono font-bold text-white uppercase tracking-wider">
            {channels.filter(c => c.isLive).length} Streams Active
          </span>
        </div>
      </div>

      {/* Main Player + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Video Player */}
        <div className="lg:col-span-2 space-y-4">
          <Card glowOnHover className="p-0 border-white/10">
            <div className="p-1">
              <motion.div
                key={activeChannel.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="relative rounded-lg overflow-hidden bg-[#020408]"
                style={{ aspectRatio: '16/9' }}
              >
                <iframe
                  width="100%"
                  height="100%"
                  src={embedUrl}
                  title={activeChannel.name}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              </motion.div>
            </div>
            
            {/* Player Controls */}
            <div className="flex items-center justify-between px-5 py-4 border-t border-white/5 bg-bg-subtle">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${getGlowBg(activeChannel.glowColor)}`}>
                  <Radio size={18} />
                </div>
                <div>
                  <div className="font-bold text-white text-[14px] flex items-center gap-2">
                    {activeChannel.name}
                    {activeChannel.isLive && <Badge variant="bull" animated>LIVE</Badge>}
                  </div>
                  <div className="text-[12px] text-[#94A3B8] mt-0.5">{activeChannel.description}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setMuted(!muted)}
                  className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors text-text-1 shadow-sm"
                >
                  {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
                <a
                  href={`https://youtube.com/watch?v=${activeChannel.embedUrl.split('/embed/')[1]?.split('?')[0]}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors text-text-1 shadow-sm"
                >
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>
          </Card>
        </div>

        {/* Channel List */}
        <div className="flex flex-col space-y-4">
          {/* Category Filter */}
          <div className="flex gap-2 flex-wrap">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all border ${
                  activeCategory === cat
                    ? 'bg-sky/10 border-sky/30 text-sky shadow-[0_0_15px_rgba(14,165,233,0.2)]'
                    : 'bg-white/5 border-white/5 text-[#64748B] hover:text-white hover:bg-white/10 hover:border-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Channels */}
          <div className="flex flex-col space-y-2 overflow-y-auto max-h-[600px] pr-1 custom-scrollbar">
            <AnimatePresence>
              {filteredChannels.map((ch, i) => {
                const isActive = activeChannel.id === ch.id;
                return (
                  <motion.button
                    key={ch.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => setActiveChannel(ch)}
                    className={`w-full text-left p-4 rounded-xl border transition-all glass hover:glass-hover ${
                      isActive ? getActiveBorder(ch.glowColor) : 'border-white/5 bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${getGlowBg(ch.glowColor)}`}>
                        <Tv size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[13px] font-bold truncate ${isActive ? 'text-white' : 'text-[#CBD5E1]'}`}>{ch.name}</span>
                          {ch.isLive && isActive && <div className="w-1.5 h-1.5 rounded-full bg-bull animate-glow-pulse"></div>}
                        </div>
                        <div className="text-[#64748B] text-[11px] truncate font-mono">{ch.category} • {ch.viewers} watching</div>
                      </div>
                      {isActive && <Activity size={16} className={`shrink-0 text-${ch.glowColor === 'purple' ? 'purple' : ch.glowColor === 'bull' ? 'bull' : ch.glowColor === 'warn' ? 'warn' : 'sky'}`} />}
                    </div>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
