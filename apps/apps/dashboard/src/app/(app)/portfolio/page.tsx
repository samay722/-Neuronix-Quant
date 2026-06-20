'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { MetricCard } from '@/components/ui/MetricCard';
import { Modal } from '@/components/ui/Modal';
import { RefreshCw, Plus, Trash2, Bot } from 'lucide-react';

export default function PortfolioPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    symbol: '',
    quantity: '',
    average_price: '',
    target_price: '',
    stop_loss: '',
    sector: '',
    notes: ''
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await api.get('/portfolio/summary');
      setData(result);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/portfolio/', {
        ...formData,
        quantity: parseFloat(formData.quantity),
        average_price: parseFloat(formData.average_price),
        target_price: formData.target_price ? parseFloat(formData.target_price) : null,
        stop_loss: formData.stop_loss ? parseFloat(formData.stop_loss) : null,
      });
      setIsModalOpen(false);
      fetchData();
      setFormData({ symbol: '', quantity: '', average_price: '', target_price: '', stop_loss: '', sector: '', notes: '' });
    } catch (error) {
      console.error(error);
      alert('Failed to add position');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Remove this position?')) return;
    try {
      await api.delete(`/portfolio/${id}`);
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const positions = data?.positions || [];
  const totalValue = data?.total_value || 0;
  const totalInvested = positions.reduce((s: number, p: any) => s + p.invested, 0);
  const totalPnl = positions.reduce((s: number, p: any) => s + p.pnl, 0);
  
  let bestPnl = -Infinity;
  let worstPnl = Infinity;
  let bestSym = '—';
  let worstSym = '—';

  positions.forEach((p: any) => {
    if (p.pnl > bestPnl) { bestPnl = p.pnl; bestSym = p.symbol; }
    if (p.pnl < worstPnl) { worstPnl = p.pnl; worstSym = p.symbol; }
  });

  return (
    <div className="space-y-6 fade-in duration-500">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-[22px] font-bold">My Portfolio</h2>
          <p className="text-[#a0aec0] text-[13px] mt-1">Live P&L tracking for all positions</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-gradient-2 px-4 py-2 rounded-lg text-sm font-semibold shadow-[0_4px_16px_rgba(66,153,225,0.3)] hover:-translate-y-0.5 transition-all text-white"
        >
          <Plus size={16} /> Add Position
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Total Value" value={`$${totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}`} glowColor="sky" />
        <MetricCard 
          label="Total P&L" 
          value={`${totalPnl >= 0 ? '+$' : '-$'}${Math.abs(totalPnl).toLocaleString(undefined, { maximumFractionDigits: 2 })}`} 
          glowColor={totalPnl >= 0 ? 'bull' : 'bear'} 
        />
        <MetricCard label="Best Performer" value={bestSym} glowColor="purple" />
        <MetricCard label="Worst Performer" value={worstSym} glowColor="bear" />
      </div>

      <Card>
        <CardHeader title="Holdings" action={
          <button onClick={fetchData} className="flex items-center gap-2 text-sm text-[#a0aec0] hover:text-white transition-colors p-2 bg-white/5 rounded-md">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        } />
        <CardBody className="pt-0 overflow-x-auto">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="border-b border-white/10">
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Symbol</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Qty</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Avg Price</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Current</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Invested</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Value</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">P&L</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">P&L %</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider"></th>
              </tr>
            </thead>
            <tbody>
              {loading && positions.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-10 text-[#a0aec0]">Loading...</td></tr>
              ) : positions.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-10 text-[#a0aec0]">No positions. Add your first position! 📈</td></tr>
              ) : (
                positions.map((p: any) => {
                  const pnlPct = p.invested > 0 ? ((p.pnl / p.invested) * 100).toFixed(2) : '0.00';
                  const isUp = p.pnl >= 0;
                  return (
                    <tr key={p.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-white">{p.symbol}</td>
                      <td className="py-3.5 px-4 font-mono">{p.quantity}</td>
                      <td className="py-3.5 px-4 font-mono">${p.average_price?.toFixed(2)}</td>
                      <td className="py-3.5 px-4 font-mono">${p.current_price?.toFixed(2)}</td>
                      <td className="py-3.5 px-4 font-mono">${p.invested?.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
                      <td className="py-3.5 px-4 font-mono">${p.current_value?.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
                      <td className={`py-3.5 px-4 font-mono font-bold ${isUp ? 'text-[#48bb78]' : 'text-[#fc8181]'}`}>
                        {isUp ? '+$' : '-$'}{Math.abs(p.pnl).toFixed(2)}
                      </td>
                      <td className={`py-3.5 px-4 font-mono font-bold ${isUp ? 'text-[#48bb78]' : 'text-[#fc8181]'}`}>
                        {isUp ? '+' : ''}{pnlPct}%
                      </td>
                      <td className="py-3.5 px-4">
                        <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded bg-[#fc8181]/10 text-[#fc8181] hover:bg-[#fc8181]/20 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </CardBody>
      </Card>

      {data?.ai_commentary && (
        <Card>
          <CardHeader title={<div className="flex items-center gap-2"><Bot size={18} className="text-[#4299e1]" /> AI Portfolio Commentary</div>} />
          <CardBody>
            <p className="text-sm leading-relaxed text-[#a0aec0]">{data.ai_commentary}</p>
          </CardBody>
        </Card>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Portfolio Position">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Symbol</label>
            <input required value={formData.symbol} onChange={e => setFormData({...formData, symbol: e.target.value.toUpperCase()})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" placeholder="AAPL" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Quantity</label>
              <input required type="number" step="0.0001" value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" placeholder="10" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Avg Buy Price ($)</label>
              <input required type="number" step="0.01" value={formData.average_price} onChange={e => setFormData({...formData, average_price: e.target.value})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" placeholder="150.00" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Target Price ($)</label>
              <input type="number" step="0.01" value={formData.target_price} onChange={e => setFormData({...formData, target_price: e.target.value})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" placeholder="200.00" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Stop Loss ($)</label>
              <input type="number" step="0.01" value={formData.stop_loss} onChange={e => setFormData({...formData, stop_loss: e.target.value})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" placeholder="130.00" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Notes</label>
            <textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" rows={2} placeholder="Entry thesis..." />
          </div>
          <button type="submit" className="w-full py-3 mt-2 bg-gradient-2 rounded-lg text-white font-semibold text-[15px] shadow-[0_4px_20px_rgba(66,153,225,0.4)]">
            Add Position
          </button>
        </form>
      </Modal>
    </div>
  );
}
