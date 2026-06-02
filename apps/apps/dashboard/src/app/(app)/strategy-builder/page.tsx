'use client';

import React from 'react';
import { Cpu, Play, Save, Settings2, Code2, MoveRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function StrategyBuilderPage() {
  return (
    <div className="space-y-6 animate-fade-in h-[calc(100vh-120px)] flex flex-col">
      <div className="flex items-start justify-between shrink-0">
        <div>
          <h1 className="text-[24px] font-extrabold text-white mb-2 flex items-center gap-3">
            <div className="w-10 h-10 bg-[rgba(16,185,129,0.15)] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.2)]">
              <Cpu size={20} className="text-[#10B981]" />
            </div>
            Strategy Builder Studio
          </h1>
          <p className="text-[#94A3B8] text-[13px] font-mono">No-code algorithmic trading logic builder and backtester</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[13px] font-semibold text-white transition-colors">
            <Save size={16} /> Save Strategy
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-bull/20 hover:bg-bull/30 border border-bull/50 rounded-lg text-[13px] font-semibold text-bull transition-colors shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            <Play size={16} fill="currentColor" /> Run Backtest
          </button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-4 gap-6 min-h-0">
        {/* Sidebar Tools */}
        <Card className="col-span-1 overflow-y-auto custom-scrollbar flex flex-col gap-4">
          <div className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-2">Triggers & Conditions</div>
          
          <div className="p-3 border border-dashed border-white/20 rounded-lg bg-white/[0.02] cursor-grab hover:bg-white/5 transition-colors flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-sky/20 flex items-center justify-center text-sky"><Settings2 size={16} /></div>
            <div className="text-[13px] font-semibold text-white">RSI Crossover</div>
          </div>
          
          <div className="p-3 border border-dashed border-white/20 rounded-lg bg-white/[0.02] cursor-grab hover:bg-white/5 transition-colors flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-purple/20 flex items-center justify-center text-purple"><Settings2 size={16} /></div>
            <div className="text-[13px] font-semibold text-white">MACD Divergence</div>
          </div>

          <div className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mt-4 mb-2">Actions</div>
          
          <div className="p-3 border border-dashed border-white/20 rounded-lg bg-white/[0.02] cursor-grab hover:bg-white/5 transition-colors flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-bull/20 flex items-center justify-center text-bull"><Code2 size={16} /></div>
            <div className="text-[13px] font-semibold text-white">Market Buy (100% BP)</div>
          </div>
        </Card>

        {/* Canvas Workspace */}
        <Card className="col-span-3 bg-[#0a0f1c] relative overflow-hidden flex items-center justify-center border-white/10" glowOnHover={false}>
          {/* Grid Background */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
          
          {/* Placeholder Nodes */}
          <div className="relative z-10 flex items-center gap-6">
            <div className="w-64 glass p-4 rounded-xl border border-sky/30 shadow-[0_0_20px_rgba(14,165,233,0.1)]">
              <Badge variant="sky" className="mb-3">CONDITION</Badge>
              <div className="text-[15px] font-bold text-white">If RSI (14) &lt; 30</div>
              <div className="text-[12px] text-[#94A3B8] font-mono mt-1">Timeframe: 1H</div>
            </div>
            
            <MoveRight size={24} className="text-[#64748B]" />
            
            <div className="w-64 glass p-4 rounded-xl border border-bull/30 shadow-[0_0_20px_rgba(16,185,129,0.1)]">
              <Badge variant="bull" className="mb-3">ACTION</Badge>
              <div className="text-[15px] font-bold text-white">Execute Buy Order</div>
              <div className="text-[12px] text-[#94A3B8] font-mono mt-1">Size: 5% of Portfolio</div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
