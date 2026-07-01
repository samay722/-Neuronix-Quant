'use client';

import React, { useState } from 'react';
import { CreditCard, Check, Zap, Crown } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PaymentModal } from '@/components/PaymentModal';

export default function PricingPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState({ name: 'Pro', price: '$49/mo' });

  const handleUpgrade = (name: string, price: string) => {
    setSelectedPlan({ name, price });
    setIsModalOpen(true);
  };
  return (
    <div className="space-y-10 animate-fade-in pb-10">
      <div className="text-center max-w-2xl mx-auto pt-8">
        <h1 className="text-[32px] font-extrabold text-white mb-4">
          Unlock the Ultimate <span className="text-grad-brand">Edge</span>
        </h1>
        <p className="text-[#94A3B8] text-[15px]">
          Upgrade to PRO for real-time options flow, unlimited AI agent tasks, and institutional-grade macro data.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {/* Basic Tier */}
        <Card className="flex flex-col border-white/5 opacity-80 hover:opacity-100 transition-opacity">
          <div className="mb-6">
            <h3 className="text-white font-bold text-[18px] mb-2">Basic</h3>
            <div className="text-[36px] font-black text-white mb-1">$0<span className="text-[14px] text-[#64748B] font-normal">/mo</span></div>
            <p className="text-[#94A3B8] text-[13px]">Perfect for getting started.</p>
          </div>
          
          <div className="space-y-4 flex-1 mb-8">
            <div className="flex items-start gap-3"><Check size={16} className="text-bull mt-0.5" /><span className="text-[#94A3B8] text-[13px]">Delayed Market Data (15m)</span></div>
            <div className="flex items-start gap-3"><Check size={16} className="text-bull mt-0.5" /><span className="text-[#94A3B8] text-[13px]">Basic AI Copilot (10/day)</span></div>
            <div className="flex items-start gap-3"><Check size={16} className="text-bull mt-0.5" /><span className="text-[#94A3B8] text-[13px]">Standard Watchlists</span></div>
          </div>
          
          <button className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-[14px] transition-colors">
            Current Plan
          </button>
        </Card>

        {/* Pro Tier */}
        <Card className="flex flex-col border-sky/30 shadow-[0_0_30px_rgba(14,165,233,0.15)] relative scale-105 z-10" glowOnHover={false}>
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <Badge variant="sky" className="px-3 py-1 text-[10px]" animated>MOST POPULAR</Badge>
          </div>
          
          <div className="mb-6 mt-2">
            <h3 className="text-white font-bold text-[18px] mb-2 flex items-center gap-2"><Zap size={18} className="text-sky fill-sky" /> Pro</h3>
            <div className="text-[36px] font-black text-white mb-1">$49<span className="text-[14px] text-[#64748B] font-normal">/mo</span></div>
            <p className="text-[#94A3B8] text-[13px]">For serious retail traders.</p>
          </div>
          
          <div className="space-y-4 flex-1 mb-8">
            <div className="flex items-start gap-3"><Check size={16} className="text-bull mt-0.5" /><span className="text-white text-[13px] font-medium">Real-time Options Flow</span></div>
            <div className="flex items-start gap-3"><Check size={16} className="text-bull mt-0.5" /><span className="text-white text-[13px] font-medium">Unlimited AI Copilot</span></div>
            <div className="flex items-start gap-3"><Check size={16} className="text-bull mt-0.5" /><span className="text-white text-[13px] font-medium">Arbitrage Scanner</span></div>
            <div className="flex items-start gap-3"><Check size={16} className="text-bull mt-0.5" /><span className="text-white text-[13px] font-medium">Social Sentiment NLP</span></div>
          </div>
          
          <button 
            onClick={() => handleUpgrade('Pro', '$49.00')}
            className="w-full py-3 rounded-xl bg-sky hover:bg-sky/90 text-white font-bold text-[14px] transition-colors shadow-[0_0_15px_rgba(14,165,233,0.4)]"
          >
            Upgrade to Pro
          </button>
        </Card>

        {/* Institutional Tier */}
        <Card className="flex flex-col border-white/5">
          <div className="mb-6">
            <h3 className="text-white font-bold text-[18px] mb-2 flex items-center gap-2"><Crown size={18} className="text-[#EAB308]" /> Institutional</h3>
            <div className="text-[36px] font-black text-white mb-1">$299<span className="text-[14px] text-[#64748B] font-normal">/mo</span></div>
            <p className="text-[#94A3B8] text-[13px]">Full API access and quant teams.</p>
          </div>
          
          <div className="space-y-4 flex-1 mb-8">
            <div className="flex items-start gap-3"><Check size={16} className="text-[#EAB308] mt-0.5" /><span className="text-white text-[13px]">Everything in Pro</span></div>
            <div className="flex items-start gap-3"><Check size={16} className="text-[#EAB308] mt-0.5" /><span className="text-white text-[13px]">REST & WebSocket API</span></div>
            <div className="flex items-start gap-3"><Check size={16} className="text-[#EAB308] mt-0.5" /><span className="text-white text-[13px]">Strategy Builder Export</span></div>
            <div className="flex items-start gap-3"><Check size={16} className="text-[#EAB308] mt-0.5" /><span className="text-white text-[13px]">Dedicated Account Manager</span></div>
          </div>
          
          <button 
            onClick={() => handleUpgrade('Institutional', '$299.00')}
            className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-[14px] transition-colors"
          >
            Contact Sales (Upgrade)
          </button>
        </Card>
      </div>

      <PaymentModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        planName={selectedPlan.name}
        price={selectedPlan.price}
      />
    </div>
  );
}
