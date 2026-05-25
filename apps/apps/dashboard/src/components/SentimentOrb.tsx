'use client';

import React, { useState, useEffect } from 'react';

type Sentiment = 'bullish' | 'bearish' | 'neutral';

export function SentimentOrb() {
  const [sentiment, setSentiment] = useState<Sentiment>('neutral');

  useEffect(() => {
    // Simulate AI sentiment changing randomly every 15 seconds based on "news stream"
    const interval = setInterval(() => {
      const random = Math.random();
      if (random > 0.66) setSentiment('bullish');
      else if (random > 0.33) setSentiment('bearish');
      else setSentiment('neutral');
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const getOrbColor = () => {
    switch (sentiment) {
      case 'bullish': return 'rgba(72, 187, 120, 0.8)'; // Green
      case 'bearish': return 'rgba(252, 129, 129, 0.8)'; // Red
      case 'neutral': return 'rgba(66, 153, 225, 0.8)'; // Blue
    }
  };

  const getLabel = () => {
    switch (sentiment) {
      case 'bullish': return 'Bullish';
      case 'bearish': return 'Bearish';
      case 'neutral': return 'Neutral';
    }
  };

  return (
    <div className="flex items-center space-x-3 bg-white/5 border border-white/10 px-4 py-2 rounded-xl backdrop-blur-md">
      <div 
        className="w-4 h-4 rounded-full animate-pulse-orb"
        style={{ 
          background: getOrbColor(),
          '--orb-color': getOrbColor() 
        } as React.CSSProperties}
      />
      <div className="flex flex-col">
        <span className="text-[10px] text-white/50 font-bold uppercase tracking-widest leading-none mb-1">
          AI Sentiment
        </span>
        <span className="text-xs text-white font-semibold leading-none">
          {getLabel()}
        </span>
      </div>
    </div>
  );
}
