import { ReactNode } from 'react';
import { Card, CardBody } from './Card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  icon?: ReactNode;
  glowColor?: 'sky' | 'purple' | 'bull' | 'bear' | 'warn';
  className?: string;
}

export function MetricCard({ 
  label, 
  value, 
  subtext, 
  trend, 
  trendValue, 
  icon, 
  glowColor = 'sky',
  className = '' 
}: MetricCardProps) {
  
  const glowMap = {
    sky: 'shadow-[0_0_20px_rgba(14,165,233,0.15)] group-hover:shadow-[0_0_24px_rgba(14,165,233,0.3)] border-[rgba(14,165,233,0.1)] group-hover:border-[rgba(14,165,233,0.3)]',
    purple: 'shadow-[0_0_20px_rgba(139,92,246,0.15)] group-hover:shadow-[0_0_24px_rgba(139,92,246,0.3)] border-[rgba(139,92,246,0.1)] group-hover:border-[rgba(139,92,246,0.3)]',
    bull: 'shadow-[0_0_20px_rgba(16,185,129,0.15)] group-hover:shadow-[0_0_24px_rgba(16,185,129,0.3)] border-[rgba(16,185,129,0.1)] group-hover:border-[rgba(16,185,129,0.3)]',
    bear: 'shadow-[0_0_20px_rgba(239,68,68,0.15)] group-hover:shadow-[0_0_24px_rgba(239,68,68,0.3)] border-[rgba(239,68,68,0.1)] group-hover:border-[rgba(239,68,68,0.3)]',
    warn: 'shadow-[0_0_20px_rgba(245,158,11,0.15)] group-hover:shadow-[0_0_24px_rgba(245,158,11,0.3)] border-[rgba(245,158,11,0.1)] group-hover:border-[rgba(245,158,11,0.3)]',
  };

  const bgMap = {
    sky: 'bg-[rgba(14,165,233,0.08)] text-[#0EA5E9]',
    purple: 'bg-[rgba(139,92,246,0.08)] text-[#8B5CF6]',
    bull: 'bg-[rgba(16,185,129,0.08)] text-[#10B981]',
    bear: 'bg-[rgba(239,68,68,0.08)] text-[#EF4444]',
    warn: 'bg-[rgba(245,158,11,0.08)] text-[#F59E0B]',
  };

  return (
    <div className={`glass rounded-xl p-5 relative overflow-hidden group transition-all duration-300 border ${glowMap[glowColor]} ${className}`}>
      {/* Background glow orb */}
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity ${bgMap[glowColor].split(' ')[0]}`}></div>
      
      <div className="flex justify-between items-start mb-3 relative z-10">
        <h4 className="text-[12px] font-semibold text-[#94A3B8] tracking-wide uppercase">{label}</h4>
        {icon && (
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${bgMap[glowColor]}`}>
            {icon}
          </div>
        )}
      </div>
      
      <div className="relative z-10">
        <div className="text-[26px] font-mono font-bold text-white mb-1 tracking-tight">
          {value}
        </div>
        
        <div className="flex items-center justify-between">
          {subtext && <div className="text-[12px] text-[#64748B]">{subtext}</div>}
          
          {trend && (
            <div className={`flex items-center gap-1 text-[12px] font-mono font-bold ${
              trend === 'up' ? 'text-bull' : trend === 'down' ? 'text-bear' : 'text-neutral'
            }`}>
              {trend === 'up' ? <TrendingUp size={14} /> : trend === 'down' ? <TrendingDown size={14} /> : <Minus size={14} />}
              {trendValue}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
