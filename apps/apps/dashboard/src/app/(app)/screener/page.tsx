'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Search, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ScreenerPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[] | null>(null);
  const [filters, setFilters] = useState({
    sector: '',
    min_price: '',
    max_price: '',
    min_market_cap: '',
    max_pe_ratio: '',
    limit: '20'
  });

  const handleScreen = async () => {
    setLoading(true);
    try {
      const payload: any = { limit: parseInt(filters.limit) };
      if (filters.sector) payload.sector = filters.sector;
      if (filters.min_price) payload.min_price = parseFloat(filters.min_price);
      if (filters.max_price) payload.max_price = parseFloat(filters.max_price);
      if (filters.min_market_cap) payload.min_market_cap = parseFloat(filters.min_market_cap);
      if (filters.max_pe_ratio) payload.max_pe_ratio = parseFloat(filters.max_pe_ratio);

      const data = await api.post('/screener/', payload);
      setResults(data.results || []);
    } catch (error: any) {
      alert(error.detail || 'Screener failed');
    } finally {
      setLoading(false);
    }
  };

  const handleWatch = async (symbol: string) => {
    try {
      await api.post('/watchlist/', { symbol });
      alert(`${symbol} added to watchlist`);
    } catch (error: any) {
      alert(error.detail || 'Failed to add to watchlist');
    }
  };

  return (
    <div className="space-y-6 fade-in duration-500">
      <div className="mb-6">
        <h2 className="text-[22px] font-bold">Stock Screener</h2>
        <p className="text-[#a0aec0] text-[13px] mt-1">Filter stocks from S&P 500 universe by any criteria</p>
      </div>

      <Card>
        <CardHeader title="Filters" />
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Sector</label>
              <select value={filters.sector} onChange={e => setFilters({...filters, sector: e.target.value})} className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none [&>option]:bg-[#0a0f2e]">
                <option value="">All Sectors</option>
                <option>Technology</option><option>Healthcare</option><option>Financials</option>
                <option>Consumer Discretionary</option><option>Consumer Staples</option>
                <option>Energy</option><option>Industrials</option><option>Materials</option>
                <option>Utilities</option><option>Real Estate</option><option>Communication Services</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Min Price ($)</label>
              <input type="number" placeholder="e.g. 10" value={filters.min_price} onChange={e => setFilters({...filters, min_price: e.target.value})} className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Max Price ($)</label>
              <input type="number" placeholder="e.g. 500" value={filters.max_price} onChange={e => setFilters({...filters, max_price: e.target.value})} className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Min Mkt Cap ($B)</label>
              <input type="number" placeholder="e.g. 10" value={filters.min_market_cap} onChange={e => setFilters({...filters, min_market_cap: e.target.value})} className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Max P/E</label>
              <input type="number" placeholder="e.g. 30" value={filters.max_pe_ratio} onChange={e => setFilters({...filters, max_pe_ratio: e.target.value})} className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" />
            </div>
            <button 
              onClick={handleScreen}
              disabled={loading}
              className="w-full py-2.5 bg-gradient-2 rounded-lg text-white font-semibold text-sm shadow-[0_4px_16px_rgba(66,153,225,0.3)] hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 h-[42px]"
            >
              {loading ? 'Screening...' : <><Search size={16} /> Screen</>}
            </button>
          </div>
        </CardBody>
      </Card>

      {results !== null && (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <CardHeader title={`Results (${results.length})`} />
          <CardBody className="p-0 overflow-x-auto">
            {results.length === 0 ? (
              <div className="text-center py-10 text-[#a0aec0]">No stocks matched your filters</div>
            ) : (
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="py-3 px-6 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Symbol</th>
                    <th className="py-3 px-6 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Company</th>
                    <th className="py-3 px-6 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Price</th>
                    <th className="py-3 px-6 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Mkt Cap</th>
                    <th className="py-3 px-6 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">P/E</th>
                    <th className="py-3 px-6 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Sector</th>
                    <th className="py-3 px-6 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Beta</th>
                    <th className="py-3 px-6 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((s) => (
                    <tr key={s.symbol} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-4 px-6 font-bold text-[#63b3ed]">{s.symbol}</td>
                      <td className="py-4 px-6 max-w-[180px] truncate">{s.company_name}</td>
                      <td className="py-4 px-6 font-mono">${s.price?.toFixed(2) || '—'}</td>
                      <td className="py-4 px-6 font-mono">{s.market_cap_b ? `$${s.market_cap_b}B` : '—'}</td>
                      <td className="py-4 px-6 font-mono">{s.pe_ratio || '—'}</td>
                      <td className="py-4 px-6">{s.sector ? <Badge variant="sky">{s.sector.split(' ').slice(0, 2).join(' ')}</Badge> : '—'}</td>
                      <td className={`py-4 px-6 font-mono ${s.beta > 1.5 ? 'text-[#fc8181]' : s.beta < 0.8 ? 'text-[#48bb78]' : ''}`}>
                        {s.beta || '—'}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex gap-2 justify-end">
                          <button 
                            onClick={() => router.push('/research')}
                            className="px-3 py-1.5 rounded bg-[#4299e1]/10 text-[#63b3ed] hover:bg-[#4299e1]/20 transition-colors flex items-center gap-1.5"
                          >
                            <Search size={14} /> Research
                          </button>
                          <button 
                            onClick={() => handleWatch(s.symbol)}
                            className="px-3 py-1.5 rounded bg-white/5 text-[#a0aec0] hover:bg-white/10 hover:text-white transition-colors flex items-center gap-1.5"
                          >
                            <Plus size={14} /> Watch
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardBody>
        </Card>
      )}
    </div>
  );
}
