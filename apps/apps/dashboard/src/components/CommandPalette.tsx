'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useCommandPalette } from '@/context/CommandContext';
import { Search, TrendingUp, Briefcase, Bot, Eye, Microscope, Zap, FileText, Settings, X, CornerDownLeft } from 'lucide-react';

type CommandItem = {
  id: string;
  title: string;
  subtitle?: string;
  icon: React.ElementType;
  action: () => void;
  category: string;
};

export function CommandPalette() {
  const { isOpen, closeCommandPalette } = useCommandPalette();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const commands: CommandItem[] = [
    { id: '1', title: 'Dashboard', icon: Zap, action: () => router.push('/dashboard'), category: 'Navigation' },
    { id: '2', title: 'My Portfolio', icon: Briefcase, action: () => router.push('/portfolio'), category: 'Navigation' },
    { id: '3', title: 'AI Copilot', subtitle: 'Launch Llama-3 Trading Assistant', icon: Bot, action: () => router.push('/copilot'), category: 'Intelligence' },
    { id: '4', title: 'Stock Screener', subtitle: 'Filter by technicals & fundamentals', icon: Microscope, action: () => router.push('/screener'), category: 'Intelligence' },
    { id: '5', title: 'Insider Trading', subtitle: 'Track Congress & CEO trades', icon: Eye, action: () => router.push('/research/insider'), category: 'Alternative Data' },
    { id: '6', title: 'Market News', icon: FileText, action: () => router.push('/news'), category: 'Alternative Data' },
    { id: '7', title: 'AAPL', subtitle: 'Apple Inc. - View Quote & Analysis', icon: TrendingUp, action: () => router.push('/research?symbol=AAPL'), category: 'Quick Quotes' },
    { id: '8', title: 'TSLA', subtitle: 'Tesla Inc. - View Quote & Analysis', icon: TrendingUp, action: () => router.push('/research?symbol=TSLA'), category: 'Quick Quotes' },
    { id: '9', title: 'System Settings', icon: Settings, action: () => router.push('/settings'), category: 'Preferences' },
  ];

  const filteredCommands = commands.filter((cmd) =>
    cmd.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (cmd.subtitle && cmd.subtitle.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Group by category
  const groups = filteredCommands.reduce((acc, cmd) => {
    if (!acc[cmd.category]) acc[cmd.category] = [];
    acc[cmd.category].push(cmd);
    return acc;
  }, {} as Record<string, CommandItem[]>);

  // Flattened ordered list for keyboard navigation
  const flatNavigableItems = Object.values(groups).flat();

  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(1, flatNavigableItems.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + flatNavigableItems.length) % Math.max(1, flatNavigableItems.length));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (flatNavigableItems.length > 0) {
          flatNavigableItems[selectedIndex].action();
          closeCommandPalette();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeCommandPalette();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, flatNavigableItems, selectedIndex]);

  if (!isOpen) return null;

  let itemGlobalIndex = 0;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-[15vh] px-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeCommandPalette}
          className="absolute inset-0 bg-[#020408]/60 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: -10 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="relative w-full max-w-[600px] glass bg-[#050B14]/90 rounded-2xl overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.6)] border border-white/10"
        >
          {/* Search Input */}
          <div className="flex items-center px-4 py-4 border-b border-white/5 bg-white/[0.02]">
            <Search className="text-sky shrink-0" size={20} />
            <input
              ref={inputRef}
              type="text"
              className="flex-1 bg-transparent border-none text-[15px] text-white px-3 focus:outline-none placeholder:text-[#64748B]"
              placeholder="Type a command or search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <kbd className="hidden sm:flex items-center gap-1 px-2 py-1 rounded bg-white/5 text-[10px] font-mono text-[#94A3B8] border border-white/10">
              ESC
            </kbd>
          </div>

          {/* Results Area */}
          <div className="max-h-[400px] overflow-y-auto custom-scrollbar p-2">
            {Object.keys(groups).length === 0 ? (
              <div className="py-14 text-center text-[#64748B] text-[13px]">
                No results found for "{searchQuery}"
              </div>
            ) : (
              Object.entries(groups).map(([category, items]) => (
                <div key={category} className="mb-4 last:mb-0">
                  <div className="px-3 py-1.5 text-[10px] font-bold text-[#475569] uppercase tracking-wider">
                    {category}
                  </div>
                  <div className="space-y-1">
                    {items.map((item) => {
                      const isActive = itemGlobalIndex === selectedIndex;
                      const currentIndex = itemGlobalIndex++;

                      return (
                        <div
                          key={item.id}
                          onMouseEnter={() => setSelectedIndex(currentIndex)}
                          onClick={() => {
                            item.action();
                            closeCommandPalette();
                          }}
                          className={`flex items-center justify-between px-3 py-3 rounded-lg cursor-pointer transition-colors ${
                            isActive ? 'bg-sky/10 border-l-2 border-sky' : 'border-l-2 border-transparent hover:bg-white/[0.03]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              isActive ? 'bg-sky/20 text-sky' : 'bg-white/5 text-[#94A3B8]'
                            }`}>
                              <item.icon size={16} />
                            </div>
                            <div className="flex flex-col">
                              <span className={`text-[13px] font-semibold ${isActive ? 'text-white' : 'text-[#CBD5E1]'}`}>
                                {item.title}
                              </span>
                              {item.subtitle && (
                                <span className={`text-[11px] ${isActive ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                                  {item.subtitle}
                                </span>
                              )}
                            </div>
                          </div>
                          {isActive && (
                            <CornerDownLeft size={14} className="text-sky shrink-0 opacity-70" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
          
          {/* Footer */}
          <div className="px-4 py-2 border-t border-white/5 bg-white/[0.01] flex items-center justify-between text-[10px] text-[#64748B]">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1"><kbd className="bg-white/10 px-1 rounded">↑</kbd><kbd className="bg-white/10 px-1 rounded">↓</kbd> to navigate</span>
              <span className="flex items-center gap-1"><kbd className="bg-white/10 px-1 rounded">↵</kbd> to select</span>
            </div>
            <div>Neuronix Terminal OS</div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
