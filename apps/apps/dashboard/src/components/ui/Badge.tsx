import { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'sky' | 'purple' | 'bull' | 'bear' | 'warn' | 'gray';
  className?: string;
  animated?: boolean;
}

export function Badge({ children, variant = 'sky', className = '', animated = false }: BadgeProps) {
  return (
    <span className={`pill pill-${variant} ${animated ? 'animate-glow-pulse' : ''} ${className}`}>
      {children}
    </span>
  );
}
