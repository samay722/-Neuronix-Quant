'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Eye, Plus, Trash2, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function WatchlistPage() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [stockData, setStockData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newSymbol, setNewSymbol] = useState('');

  const fetchWatchlist = async () => {
    setLoading(true);
    try {
      const result = await api.get('/watchlist/');
      setItems(result);

      if (result.length > 0) {
        const promises = result.map((item: any) => 
          api.get(`/stocks/${item.symbol}`)
            .catch(() => ({ symbol: item.symbol, price: null, company_name: item.symbol }))
        );
        const data = await Promise.all(promises);
        setStockData(data);
      } else {
        setStockData([]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const handleAdd = async () => {
    if (!newSymbol.trim()) return;
    try {
      await api.post('/watchlist/', { symbol: newSymbol.toUpperCase() });
      setNewSymbol('');
      fetchWatchlist();
    } catch (error: any) {
      alert(error.detail || 'Failed to add to watchlist');
    }
  };

  const handleDelete = async (symbol: string) => {
    try {
      await api.delete(`/watchlist/${symbol}`);
      fetchWatchlist();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="space-y-6 fade-in duration-500">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-[22px] font-bold">Watchlist</h2>
          <p className="text-[#a0aec0] text-[13px] mt-1">Monitor your tracked stocks</p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 focus-within:border-[#4299e1] transition-colors w-[200px]">
            <input 
              type="text" 
              value={newSymbol}
              onChange={(e) => setNewSymbol(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="Add symbol..." 
              className="w-full bg-transparent border-none outline-none text-[#f0f4ff] py-2 text-sm"
            />
          </div>
          <button 
            onClick={handleAdd}
            className="flex items-center gap-2 bg-gradient-2 px-4 py-2 rounded-lg text-sm font-semibold shadow-[0_4px_16px_rgba(66,153,225,0.3)] hover:-translate-y-0.5 transition-all text-white"
          >
            <Plus size={16} /> Add
          </button>
        </div>
      </div>

      <Card>
        <CardBody className="p-0 overflow-x-auto">
          {loading && items.length === 0 ? (
            <div className="text-center py-10 text-[#a0aec0]">Loading...</div>
          ) : items.length === 0 ? (
            <div className="text-center py-16">
              <Eye size={48} className="mx-auto mb-4 opacity-50 text-[#a0aec0]" />
              <h3 className="text-base font-semibold text-[#f0f4ff] mb-2">Watchlist is empty</h3>
              <p className="text-sm text-[#a0aec0]">Add stock symbols to track them here</p>
            </div>
          ) : (
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="py-3 px-6 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Symbol</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Company</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Price</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Market Cap</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Sector</th>
                  <th className="py-3 px-6 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {stockData.map((s) => (
                  <tr key={s.symbol} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-4 px-6 font-bold text-[#63b3ed]">{s.symbol}</td>
                    <td className="py-4 px-6 max-w-[200px] truncate">{s.company_name || '—'}</td>
                    <td className="py-4 px-6 font-mono">{s.price ? `$${s.price.toLocaleString()}` : '—'}</td>
                    <td className="py-4 px-6 font-mono">{s.market_cap ? `$${(s.market_cap / 1e9).toFixed(2)}B` : '—'}</td>
                    <td className="py-4 px-6">{s.sector ? <Badge variant="sky">{s.sector}</Badge> : '—'}</td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex gap-2 justify-end">
                        <button 
                          onClick={() => router.push('/research')} // Would normally pass symbol via context/state
                          className="px-3 py-1.5 rounded bg-white/5 text-[#a0aec0] hover:bg-white/10 hover:text-white transition-colors flex items-center gap-1.5"
                        >
                          <Search size={14} /> Research
                        </button>
                        <button 
                          onClick={() => handleDelete(s.symbol)}
                          className="p-1.5 rounded bg-[#fc8181]/10 text-[#fc8181] hover:bg-[#fc8181]/20 transition-colors"
                        >
                          <Trash2 size={16} />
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
    </div>
  );
}
