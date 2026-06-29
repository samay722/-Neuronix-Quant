'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Briefcase,
  BookOpen,
  BellRing,
  Microscope,
  Eye,
  Target,
  Bot,
  AlertTriangle,
  Sparkles,
  Zap,
  FlaskConical,
  Tv,
  Newspaper,
  TrendingUp,
  LogOut,
  Settings,
  ChevronRight,
  Swords,
  Waves,
  MessageSquare,
  Globe,
  Cpu,
  Trophy,
  CreditCard,
  CalendarDays,
  Radio,
  TestTube2,
  Network,
  BrainCog,
  Search
} from 'lucide-react';
import { useEffect, useState } from 'react';

const navGroups = [
  {
    label: 'Overview',
    items: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, badge: 'LIVE' },
      { name: 'Market Overview', path: '/news', icon: TrendingUp },
    ]
  },
  {
    label: 'AI Daily Intelligence',
    items: [
      { name: 'AI Market Radar', path: '/radar', icon: Radio, badge: 'NEW' },
      { name: 'Earnings Calendar', path: '/earnings', icon: CalendarDays },
      { name: 'Macro Dashboard', path: '/research/macro', icon: Globe },
      { name: 'Live TV Feeds', path: '/channels', icon: Tv },
    ]
  },
  {
    label: 'Portfolio Management',
    items: [
      { name: 'Holdings', path: '/portfolio', icon: Briefcase },
      { name: 'Trade Journal', path: '/trades', icon: BookOpen },
      { name: 'Alerts Manager', path: '/alerts', icon: BellRing },
    ]
  },
  {
    label: 'Intelligence & Research',
    items: [
      { name: 'Stock Screener', path: '/screener', icon: Target },
      { name: 'Insider Trading', path: '/research/insider', icon: Eye, badge: 'HOT' },
      { name: 'Options Flow', path: '/options', icon: Waves, badge: 'LIVE' },
      { name: 'Social Sentiment', path: '/research/sentiment', icon: MessageSquare },
      { name: 'Deep Research', path: '/research', icon: Microscope },
      { name: 'Watchlists', path: '/watchlist', icon: Eye },
      { name: 'Backtesting', path: '/backtest', icon: FlaskConical },
    ]
  },
  {
    label: 'AI Agents',
    items: [
      { name: 'AI War Room', path: '/research/war-room', icon: Swords, badge: 'MULTI-AGENT' },
      { name: 'Research Agent', path: '/research/agent', icon: Search, badge: 'NEW' },
      { name: 'Strategy Builder', path: '/strategy-builder', icon: Cpu },
      { name: 'Arbitrage Scanner', path: '/arbitrage', icon: Zap },
      { name: 'AI Copilot', path: '/copilot', icon: Bot, badge: 'Llama 3' },
      { name: 'Risk Analyzer', path: '/risk', icon: AlertTriangle },
      { name: 'Portfolio Builder', path: '/ai-portfolio', icon: Sparkles },
      { name: 'SEC Document Q&A', path: '/rag', icon: BookOpen },
    ]
  },
  {
    label: 'Portfolio Intelligence',
    items: [
      { name: 'Portfolio Twin', path: '/portfolio/twin', icon: TestTube2, badge: 'NEW' },
      { name: 'Portfolio Copilot', path: '/portfolio/copilot', icon: BrainCog, badge: 'NEW' },
      { name: 'Event Impact Engine', path: '/events', icon: Network, badge: 'NEW' },
    ]
  },
  {
    label: 'Community & Settings',
    items: [
      { name: 'Tournaments', path: '/tournaments', icon: Trophy },
      { name: 'Pricing & Pro', path: '/pricing', icon: CreditCard, badge: 'UPGRADE' },
    ]
  }
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ username?: string; email?: string } | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('nq_user');
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch {}
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('nq_token');
    localStorage.removeItem('nq_user');
    router.push('/login');
  };

  const username = user?.username || user?.email?.split('@')[0] || 'Trader';

  return (
    <aside className="w-[260px] bg-bg-elevated/90 backdrop-blur-xl border-r border-white/5 fixed top-0 left-0 bottom-0 flex flex-col z-[100] shadow-[4px_0_24px_rgba(0,0,0,0.2)]">
      {/* Brand Header */}
      <div className="h-[64px] px-5 flex items-center justify-between border-b border-white/5 shrink-0 bg-white/[0.01]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl grad-brand flex items-center justify-center shadow-[0_0_20px_rgba(14,165,233,0.35)] relative">
            <Zap className="text-white" size={18} fill="white" />
            <div className="absolute inset-0 bg-white/10 rounded-xl animate-glow-pulse"></div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[15px] font-extrabold tracking-tight text-grad-brand leading-none">
                Neuronix
              </h1>
              <span className="px-1.5 py-0.5 bg-sky/10 border border-sky/20 rounded text-[8px] font-mono font-bold text-sky/80 tracking-wider">PRO</span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <div className="w-1 h-1 rounded-full bg-bull animate-pulse" />
              <div className="text-[9px] font-mono font-semibold tracking-widest text-[#475569] uppercase">
                Quant Terminal v2.0
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 custom-scrollbar">
        {navGroups.map((group, groupIdx) => (
          <div key={group.label} className={groupIdx > 0 ? 'mt-6' : ''}>
            <div className="px-3 mb-2 text-[10px] font-bold text-[#475569] uppercase tracking-wider flex items-center gap-2">
              {group.label}
              <div className="h-px flex-1 bg-white/5"></div>
            </div>
            
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = pathname === item.path;
                const Icon = item.icon;

                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`sidebar-item ${isActive ? 'active' : ''}`}
                  >
                    <Icon size={16} strokeWidth={isActive ? 2.5 : 2} className={isActive ? 'text-sky' : 'text-[#64748B]'} />
                    <span className="flex-1 truncate">{item.name}</span>
                    
                    {item.badge && (
                      <span className={`pill text-[9px] py-0.5 px-2 ${
                        item.badge === 'LIVE' ? 'pill-bull live-dot' :
                        item.badge === 'HOT' ? 'pill-bear' :
                        item.badge === 'UPGRADE' ? 'pill-warn' :
                        item.badge === 'NEW' ? 'pill-purple' :
                        'pill-sky'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-white/5 bg-white/[0.02]">
        <div className="glass rounded-xl p-3 flex items-center gap-3 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-sky/10 to-purple/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
          <div className="w-9 h-9 rounded-full bg-bg-subtle border border-white/10 flex items-center justify-center shrink-0">
            <span className="text-[13px] font-bold text-sky">
              {username.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-semibold text-text-1 truncate">{username}</div>
            <div className="text-[11px] text-[#10B981] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981]"></span>
              Connected
            </div>
          </div>
          <button onClick={handleLogout} className="relative z-10 p-1.5 text-[#64748B] hover:text-white rounded-md hover:bg-white/10 transition-colors" title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
