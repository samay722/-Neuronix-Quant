'use client';

import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import toast from 'react-hot-toast';

export interface LiveQuote {
  symbol: string;
  price: number | null;
  change: number | null;
  change_pct: number | null;
  timestamp: string;
}

interface WebSocketContextType {
  quotes: Record<string, LiveQuote>;
  subscribe: (symbols: string[]) => void;
  unsubscribe: (symbols: string[]) => void;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

export function WebSocketProvider({ children }: { children: React.ReactNode }) {
  const [quotes, setQuotes] = useState<Record<string, LiveQuote>>({});
  const ws = useRef<WebSocket | null>(null);
  const reconnectTimeout = useRef<NodeJS.Timeout | undefined>(undefined);

  const connect = () => {
    const wsUrl = 'ws://127.0.0.1:8000/ws/market';
      
    ws.current = new WebSocket(wsUrl);

    ws.current.onopen = () => {
      console.log('Market WebSocket Connected');
      // Re-subscribe to existing keys if reconnecting
      const existingSymbols = Object.keys(quotes);
      if (existingSymbols.length > 0) {
        ws.current?.send(JSON.stringify({ action: 'subscribe', symbols: existingSymbols }));
      }
    };

    ws.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'quotes' && Array.isArray(data.data)) {
          setQuotes(prev => {
            const next = { ...prev };
            data.data.forEach((q: LiveQuote) => {
              if (!prev[q.symbol] || prev[q.symbol].price !== q.price) {
                 next[q.symbol] = q;
              }
            });
            return next;
          });
        }
      } catch (err) {
        console.error('Failed to parse WS message', err);
      }
    };

    ws.current.onclose = () => {
      console.log('Market WebSocket Disconnected. Reconnecting in 3s...');
      reconnectTimeout.current = setTimeout(connect, 3000);
    };
  };

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
      if (ws.current) {
        ws.current.onclose = null;
        ws.current.close();
      }
    };
  }, []);

  const subscribe = (symbols: string[]) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ action: 'subscribe', symbols }));
    } else {
      setTimeout(() => subscribe(symbols), 1000);
    }
  };

  const unsubscribe = (symbols: string[]) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ action: 'unsubscribe', symbols }));
    }
  };

  return (
    <WebSocketContext.Provider value={{ quotes, subscribe, unsubscribe }}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocket() {
  const context = useContext(WebSocketContext);
  if (context === undefined) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
}
