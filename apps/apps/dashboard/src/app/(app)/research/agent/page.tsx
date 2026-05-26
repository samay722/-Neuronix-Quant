'use client';

import React, { useState } from 'react';
import { Search, Brain, Loader2, FileText, TrendingUp, Building2, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import ReactMarkdown from 'react-markdown';

interface ResearchResult {
  query: string;
  topic: string;
  tickers_analyzed: string[];
  companies: any[];
  report: string;
  timestamp: string;
}

const EXAMPLE_QUERIES = [
  'Research all Indian AI companies',
  'Analyze the EV sector leaders',
  'Compare US semiconductor stocks',
  'Research cloud computing giants',
  'Analyze biotech stocks under $5B market cap',
  'Compare fintech disruptors vs banks',
];

export default function ResearchAgentPage() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState('');

  const runResearch = async (q?: string) => {
    const finalQuery = q || query;
    if (!finalQuery.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    setStep('Extracting intent and identifying tickers...');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || '/api'}/research-agent/research`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: finalQuery }),
      });
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const json = await res.json();
      setResult(json.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
      setStep('');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-[24px] font-extrabold text-white mb-2 flex items-center gap-3">
          <div className="w-10 h-10 bg-[rgba(16,185,129,0.15)] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.2)]">
            <Search size={20} className="text-bull" />
          </div>
          Autonomous Research Agent
        </h1>
        <p className="text-[#94A3B8] text-[13px] font-mono">
          Ask anything — the AI collects data, reads filings, builds comparisons, and generates institutional reports
        </p>
      </div>

      {/* Search */}
      <Card>
        <div className="flex gap-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !loading && runResearch()}
            placeholder='e.g. "Research all Indian AI companies" or "Compare US semiconductor stocks"'
            className="flex-1 bg-black/50 border border-white/10 rounded-xl px-5 py-4 text-white text-[15px] focus:border-bull focus:outline-none transition-colors placeholder-[#475569]"
          />
          <button onClick={() => runResearch()} disabled={loading || !query.trim()}
            className="px-6 py-4 rounded-xl bg-bull hover:bg-bull/90 text-white font-bold text-[14px] transition-colors shadow-[0_0_15px_rgba(16,185,129,0.3)] flex items-center gap-2 disabled:opacity-50 whitespace-nowrap">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {loading ? 'Researching...' : 'Research'}
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {EXAMPLE_QUERIES.map((q) => (
            <button key={q} onClick={() => { setQuery(q); runResearch(q); }}
              className="px-3 py-1.5 text-[11px] font-bold text-[#94A3B8] hover:text-white border border-white/10 hover:border-bull/30 rounded-lg bg-white/[0.02] hover:bg-bull/5 transition-all">
              {q}
            </button>
          ))}
        </div>
      </Card>

      {/* Loading State */}
      {loading && (
        <Card className="flex flex-col items-center justify-center py-20 gap-5">
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-bull/10 flex items-center justify-center">
              <Brain size={28} className="text-bull animate-pulse" />
            </div>
            <div className="absolute inset-0 rounded-full border-2 border-bull/20 animate-ping" />
          </div>
          <div className="text-center space-y-2">
            <div className="text-white font-bold text-[16px]">Agent Working...</div>
            <div className="text-[#94A3B8] font-mono text-[13px]">Collecting data → Analyzing filings → Building report</div>
            <div className="text-[#64748B] text-[12px]">This may take 20-40 seconds</div>
          </div>
        </Card>
      )}

      {error && <div className="p-4 rounded-lg bg-bear/10 border border-bear/30 text-bear text-[13px] font-mono">⚠ {error}</div>}

      {result && (
        <>
          {/* Tickers Scanned */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-[12px] font-bold text-[#64748B] uppercase tracking-wider">Tickers Analyzed:</span>
            {result.tickers_analyzed.map((t) => (
              <span key={t} className="px-3 py-1 text-[12px] font-bold text-white bg-bull/10 border border-bull/20 rounded-lg">{t}</span>
            ))}
          </div>

          {/* Company Cards */}
          {result.companies.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {result.companies.filter(c => !c.error).map((company) => (
                <Card key={company.symbol} className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-bull/10 flex items-center justify-center"><Building2 size={14} className="text-bull" /></div>
                    <span className="font-black text-white text-[14px]">{company.symbol}</span>
                  </div>
                  <div className="text-[#94A3B8] text-[11px] truncate mb-2">{company.name}</div>
                  {company.price && <div className="text-white font-mono font-bold text-[14px]">${company.price}</div>}
                  {company.market_cap && (
                    <div className="text-[#64748B] text-[11px] font-mono">
                      MCap: ${(company.market_cap / 1e9).toFixed(1)}B
                    </div>
                  )}
                  {company.revenue_growth && (
                    <div className={`text-[11px] font-bold mt-1 ${company.revenue_growth > 0 ? 'text-bull' : 'text-bear'}`}>
                      Rev Growth: {(company.revenue_growth * 100).toFixed(1)}%
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}

          {/* Research Report */}
          <Card>
            <div className="flex items-center gap-2 text-[12px] font-bold text-sky uppercase tracking-wider mb-6">
              <FileText size={16} /> Institutional Research Report
            </div>
            <div className="prose prose-invert prose-sm max-w-none text-[#CBD5E1] [&_h2]:text-white [&_h2]:font-bold [&_h2]:text-[16px] [&_h2]:mt-6 [&_h2]:mb-3 [&_strong]:text-white [&_h3]:text-sky [&_h3]:font-bold [&_table]:w-full [&_th]:text-left [&_th]:text-[#94A3B8] [&_th]:font-bold [&_th]:text-[11px] [&_th]:uppercase [&_th]:tracking-wider [&_th]:pb-2 [&_td]:text-[13px] [&_td]:py-2 [&_td]:pr-4 [&_li]:text-[13px] [&_li]:leading-relaxed [&_p]:text-[13px] [&_p]:leading-relaxed">
              <ReactMarkdown>{result.report}</ReactMarkdown>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
