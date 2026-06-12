import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  glowOnHover?: boolean;
  style?: React.CSSProperties;
}

export function Card({ children, className = '', glowOnHover = false, style }: CardProps) {
  return (
    <div style={style} className={`glass rounded-xl overflow-hidden ${glowOnHover ? 'glass-hover transition-all duration-300' : ''} ${className}`}>
      {children}
    </div>
  );
}

export function CardHeader({ title, action, className = '' }: { title: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={`px-5 py-4 border-b border-white/5 flex items-center justify-between bg-white/[0.01] ${className}`}>
      <h3 className="text-[14px] font-semibold text-text-1 flex items-center gap-2">
        {title}
      </h3>
      {action && <div>{action}</div>}
    </div>
  );
}

export function CardBody({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`p-5 ${className}`}>{children}</div>;
}
