'use client';

import React, { useState, useEffect } from 'react';
import { useWebSocket } from '@/context/WebSocketContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity } from 'lucide-react';

interface WhaleAlert {
  id: string;
  symbol: string;
  type: 'buy' | 'sell';
  volume: string;
  time: string;
}

export function WhaleTracker() {
  const [alerts, setAlerts] = useState<WhaleAlert[]>([]);
  const { quotes } = useWebSocket();

  useEffect(() => {
    // Simulate real-time unusual options/volume activity based on active quotes
    const interval = setInterval(() => {
      const activeSymbols = Object.keys(quotes);
      if (activeSymbols.length === 0) return;

      const randomSymbol = activeSymbols[Math.floor(Math.random() * activeSymbols.length)];
      const isBuy = Math.random() > 0.5;
      
      const newAlert: WhaleAlert = {
        id: Math.random().toString(36).substr(2, 9),
        symbol: randomSymbol,
        type: isBuy ? 'buy' : 'sell',
        volume: (Math.random() * 5 + 1).toFixed(1) + 'M',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      };

      setAlerts(prev => [newAlert, ...prev].slice(0, 5)); // Keep last 5
    }, 8000); // New alert every 8s

    return () => clearInterval(interval);
  }, [quotes]);

  return (
    <div className="glass-card rounded-2xl p-5 relative overflow-hidden flex flex-col h-full min-h-[280px]">
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-4 flex items-center justify-center shadow-glow">
          <Activity className="text-white" size={20} />
        </div>
        <div>
          <h3 className="text-white font-bold text-lg">Whale Tracker</h3>
          <p className="text-white/50 text-[11px] uppercase tracking-wider">Unusual Block Trades</p>
        </div>
      </div>

      <div className="flex-1 flex flex-col space-y-2 overflow-y-auto pr-2">
        <AnimatePresence initial={false}>
          {alerts.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="text-white/30 text-sm italic text-center mt-8"
            >
              Listening for block trades...
            </motion.div>
          )}
          {alerts.map((alert) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -20, height: 0 }}
              animate={{ opacity: 1, x: 0, height: 'auto' }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <span className={`w-2 h-2 rounded-full ${alert.type === 'buy' ? 'bg-[#48bb78] shadow-[0_0_8px_#48bb78]' : 'bg-[#fc8181] shadow-[0_0_8px_#fc8181]'}`} />
                <span className="text-white font-bold text-[13px] w-12">{alert.symbol}</span>
              </div>
              <div className="flex flex-col items-end">
                <span className={`text-[12px] font-bold ${alert.type === 'buy' ? 'text-[#48bb78]' : 'text-[#fc8181]'}`}>
                  {alert.type === 'buy' ? 'BLOCK BUY' : 'BLOCK SELL'} {alert.volume}
                </span>
                <span className="text-[10px] text-white/40">{alert.time}</span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
