'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface CommandContextType {
  isOpen: boolean;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
  toggleCommandPalette: () => void;
}

const CommandContext = createContext<CommandContextType | undefined>(undefined);

export function CommandProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openCommandPalette = () => setIsOpen(true);
  const closeCommandPalette = () => setIsOpen(false);
  const toggleCommandPalette = () => setIsOpen((prev) => !prev);

  // Global hotkey: Cmd+K or Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        toggleCommandPalette();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <CommandContext.Provider value={{ isOpen, openCommandPalette, closeCommandPalette, toggleCommandPalette }}>
      {children}
    </CommandContext.Provider>
  );
}

export function useCommandPalette() {
  const context = useContext(CommandContext);
  if (context === undefined) {
    throw new Error('useCommandPalette must be used within a CommandProvider');
  }
  return context;
}
