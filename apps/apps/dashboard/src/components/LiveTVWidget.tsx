'use client';

import React, { useState } from 'react';
import { Tv, X, Maximize2, Minimize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function LiveTVWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  return (
    <>
      {/* Trigger Button if Closed */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-[100] w-14 h-14 bg-gradient-1 rounded-full shadow-strong flex items-center justify-center hover:scale-105 transition-transform cursor-pointer border border-white/20"
          >
            <Tv className="text-white w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* PIP Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            drag
            dragMomentum={false}
            className={`fixed bottom-6 right-6 z-[100] bg-[#0c142d] border border-white/10 shadow-strong rounded-2xl overflow-hidden backdrop-blur-2xl ${isMinimized ? 'w-[280px]' : 'w-[400px] aspect-video'}`}
          >
            {/* Header / Drag Handle */}
            <div className="flex items-center justify-between px-3 py-2 bg-black/40 cursor-grab active:cursor-grabbing border-b border-white/10">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-[11px] font-bold text-white uppercase tracking-wider">NBC News Live</span>
              </div>
              <div className="flex items-center space-x-2">
                <button onClick={() => setIsMinimized(!isMinimized)} className="text-white/50 hover:text-white transition-colors">
                  {isMinimized ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
                </button>
                <button onClick={() => setIsOpen(false)} className="text-white/50 hover:text-white transition-colors">
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Video Player */}
            {!isMinimized && (
              <div className="w-full h-[calc(100%-36px)] bg-black relative">
                {/* Embedded YouTube Live (e.g. Bloomberg) */}
                <iframe 
                  width="100%" 
                  height="100%" 
                  src="https://www.youtube.com/embed/live_stream?channel=UCeY0bbntWzzVIaj2z3QigXg&autoplay=1&mute=1&controls=0" 
                  title="Live News" 
                  frameBorder="0" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowFullScreen
                ></iframe>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
