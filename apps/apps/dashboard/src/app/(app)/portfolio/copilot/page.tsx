'use client';

import React, { useState } from 'react';
import { Bot, Send, Loader2, PieChart, Brain, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const DEFAULT_POSITIONS = [
  { symbol: 'NVDA', quantity: 10, avg_price: 400 },
  { symbol: 'AAPL', quantity: 20, avg_price: 170 },
  { symbol: 'TSLA', quantity: 15, avg_price: 220 },
  { symbol: 'MSFT', quantity: 8, avg_price: 350 },
];

const SUGGESTED_QUESTIONS = [
  'How risky is my portfolio?',
  'Am I overexposed to AI stocks?',
  'How can I improve my risk-adjusted returns?',
  'What is my biggest single-stock concentration risk?',
  'Should I add bonds to my portfolio?',
  'How correlated are my positions?',
];

export default function PortfolioCopilotPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hello! I'm your **Portfolio Copilot**. I have access to your portfolio positions and can analyze your risk, exposure, and suggest optimizations. Ask me anything about your holdings!"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [portfolioValue, setPortfolioValue] = useState<number | null>(null);
  const [sectorExposure, setSectorExposure] = useState<Record<string, number> | null>(null);

  const askCopilot = async (question: string) => {
    if (!question.trim()) return;
    setMessages(prev => [...prev, { role: 'user', content: question }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || '/api'}/portfolio-copilot/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ positions: DEFAULT_POSITIONS, question }),
      });
      const json = await res.json();
      const data = json.data;
      setMessages(prev => [...prev, { role: 'assistant', content: data.answer }]);
      if (data.portfolio_value) setPortfolioValue(data.portfolio_value);
      if (data.sector_exposure) setSectorExposure(data.sector_exposure);
    } catch (err: any) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-[24px] font-extrabold text-white mb-2 flex items-center gap-3">
          <div className="w-10 h-10 bg-[rgba(14,165,233,0.15)] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(14,165,233,0.2)]">
            <Bot size={20} className="text-sky" />
          </div>
          Portfolio Copilot
        </h1>
        <p className="text-[#94A3B8] text-[13px] font-mono">
          AI that knows your portfolio — ask about risk, exposure, and optimization
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <Card className="flex-1 p-0 overflow-hidden" style={{ minHeight: '500px' }}>
            {/* Messages */}
            <div className="flex flex-col gap-4 p-6 overflow-y-auto max-h-[500px] custom-scrollbar">
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    msg.role === 'assistant' ? 'bg-sky/20 text-sky' : 'bg-white/10 text-white'
                  }`}>
                    {msg.role === 'assistant' ? <Brain size={16} /> : <span className="text-[11px] font-bold">You</span>}
                  </div>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${
                    msg.role === 'assistant'
                      ? 'bg-white/5 border border-white/10 text-white rounded-tl-none'
                      : 'bg-sky/20 border border-sky/30 text-white rounded-tr-none'
                  }`}>
                    {msg.content.split('**').map((part, j) =>
                      j % 2 === 1 ? <strong key={j} className="text-white font-bold">{part}</strong> : part
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-sky/20 text-sky flex items-center justify-center"><Brain size={16}/></div>
                  <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin text-sky" />
                    <span className="text-[#94A3B8] text-[13px]">Analyzing your portfolio...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="border-t border-white/10 p-4 flex gap-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !loading && askCopilot(input)}
                placeholder="Ask about your portfolio..."
                className="flex-1 bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white text-[14px] focus:border-sky focus:outline-none transition-colors placeholder-[#475569]"
              />
              <button
                onClick={() => askCopilot(input)}
                disabled={loading || !input.trim()}
                className="w-12 h-12 rounded-xl bg-sky hover:bg-sky/90 text-white flex items-center justify-center transition-colors disabled:opacity-50 shadow-[0_0_15px_rgba(14,165,233,0.3)]"
              >
                <Send size={18} />
              </button>
            </div>
          </Card>

          {/* Suggested Questions */}
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button key={q} onClick={() => askCopilot(q)}
                className="px-3 py-1.5 text-[11px] font-bold text-[#94A3B8] hover:text-white border border-white/10 hover:border-sky/30 rounded-lg bg-white/[0.02] hover:bg-sky/5 transition-all">
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Portfolio Summary */}
        <div className="space-y-4">
          <Card>
            <div className="text-[12px] font-bold text-[#64748B] uppercase tracking-wider mb-4 flex items-center gap-2">
              <Sparkles size={14} className="text-sky" /> Your Portfolio
            </div>
            <div className="space-y-3">
              {DEFAULT_POSITIONS.map((pos) => (
                <div key={pos.symbol} className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] border border-white/5">
                  <div>
                    <div className="text-white font-bold text-[13px]">{pos.symbol}</div>
                    <div className="text-[#64748B] text-[11px] font-mono">{pos.quantity} shares</div>
                  </div>
                  <div className="text-right">
                    <div className="text-white text-[12px] font-mono">${pos.avg_price}</div>
                    <div className="text-[#64748B] text-[11px]">avg</div>
                  </div>
                </div>
              ))}
            </div>
            {portfolioValue && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <div className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1">Est. Portfolio Value</div>
                <div className="text-[22px] font-black text-white">${portfolioValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
              </div>
            )}
          </Card>

          {sectorExposure && (
            <Card>
              <div className="text-[12px] font-bold text-[#64748B] uppercase tracking-wider mb-4 flex items-center gap-2">
                <PieChart size={14} className="text-sky" /> Sector Exposure
              </div>
              <div className="space-y-2">
                {Object.entries(sectorExposure).sort(([,a],[,b])=>b-a).map(([sector, pct]) => (
                  <div key={sector}>
                    <div className="flex justify-between text-[12px] mb-1">
                      <span className="text-[#94A3B8]">{sector}</span>
                      <span className="text-white font-bold">{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-sky rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
