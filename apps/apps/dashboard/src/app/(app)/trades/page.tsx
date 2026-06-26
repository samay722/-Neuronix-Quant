'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { MetricCard } from '@/components/ui/MetricCard';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { RefreshCw, Plus, Trash2 } from 'lucide-react';

export default function TradesPage() {
  const [trades, setTrades] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    symbol: '',
    action: 'buy',
    quantity: '',
    price: '',
    fees: '0',
    strategy: '',
    notes: ''
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tradesRes, analyticsRes] = await Promise.all([
        api.get('/trades/'),
        api.get('/trades/analytics')
      ]);
      setTrades(tradesRes);
      setAnalytics(analyticsRes);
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
      await api.post('/trades/', {
        ...formData,
        quantity: parseFloat(formData.quantity),
        price: parseFloat(formData.price),
        fees: parseFloat(formData.fees) || 0,
        strategy: formData.strategy || null,
        notes: formData.notes || null
      });
      setIsModalOpen(false);
      fetchData();
      setFormData({ symbol: '', action: 'buy', quantity: '', price: '', fees: '0', strategy: '', notes: '' });
    } catch (error: any) {
      alert(error.detail || 'Failed to add trade');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this trade record?')) return;
    try {
      await api.delete(`/trades/${id}`);
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const pnl = analytics?.total_realized_pnl || 0;

  return (
    <div className="space-y-6 fade-in duration-500">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-[22px] font-bold">Trade Journal</h2>
          <p className="text-[#a0aec0] text-[13px] mt-1">Track all trades & analyze performance</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-gradient-2 px-4 py-2 rounded-lg text-sm font-semibold shadow-[0_4px_16px_rgba(66,153,225,0.3)] hover:-translate-y-0.5 transition-all text-white"
        >
          <Plus size={16} /> Log Trade
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Total Trades" value={analytics.total_trades || 0} glowColor="sky" />
        <MetricCard 
          label="Realized P&L" 
          value={`${pnl >= 0 ? '+$' : '-$'}${Math.abs(pnl).toLocaleString(undefined, { maximumFractionDigits: 2 })}`} 
          glowColor={pnl >= 0 ? 'bull' : 'bear'} 
        />
        <MetricCard label="Win Rate" value={`${analytics.win_rate || 0}%`} glowColor="purple" />
        <MetricCard label="Avg Trade Size" value={`$${(analytics.avg_trade_size || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`} glowColor="sky" />
      </div>

      <Card>
        <CardHeader title="Trade History" action={
          <button onClick={fetchData} className="flex items-center gap-2 text-sm text-[#a0aec0] hover:text-white transition-colors p-2 bg-white/5 rounded-md">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        } />
        <CardBody className="pt-0 overflow-x-auto">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="border-b border-white/10">
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Date</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Symbol</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Action</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Qty</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Price</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Total</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Strategy</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Notes</th>
                <th className="py-3 px-4 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider"></th>
              </tr>
            </thead>
            <tbody>
              {loading && trades.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-10 text-[#a0aec0]">Loading...</td></tr>
              ) : trades.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-10 text-[#a0aec0]">No trades logged yet. Log your first trade! 📒</td></tr>
              ) : (
                trades.map((t: any) => (
                  <tr key={t.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-4 font-mono">{new Date(t.created_at).toLocaleDateString()}</td>
                    <td className="py-3.5 px-4 font-bold text-white">{t.symbol}</td>
                    <td className="py-3.5 px-4">
                      <Badge variant={t.action === 'buy' ? 'bull' : 'bear'}>
                        {t.action.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 font-mono">{t.quantity}</td>
                    <td className="py-3.5 px-4 font-mono">${t.price?.toFixed(2)}</td>
                    <td className="py-3.5 px-4 font-mono">${(t.quantity * t.price).toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
                    <td className="py-3.5 px-4">{t.strategy ? <Badge variant="sky">{t.strategy}</Badge> : '—'}</td>
                    <td className="py-3.5 px-4 max-w-[150px] truncate text-[#a0aec0]" title={t.notes}>{t.notes || '—'}</td>
                    <td className="py-3.5 px-4">
                      <button onClick={() => handleDelete(t.id)} className="p-1.5 rounded bg-[#fc8181]/10 text-[#fc8181] hover:bg-[#fc8181]/20 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardBody>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Log Trade">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Symbol</label>
              <input required value={formData.symbol} onChange={e => setFormData({...formData, symbol: e.target.value.toUpperCase()})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" placeholder="AAPL" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Action</label>
              <select value={formData.action} onChange={e => setFormData({...formData, action: e.target.value})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none [&>option]:bg-[#0a0f2e]">
                <option value="buy">🟢 Buy</option>
                <option value="sell">🔴 Sell</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Quantity</label>
              <input required type="number" step="0.0001" value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" placeholder="10" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Price ($)</label>
              <input required type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" placeholder="150.00" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Fees ($)</label>
              <input type="number" step="0.01" value={formData.fees} onChange={e => setFormData({...formData, fees: e.target.value})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" placeholder="0.00" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Strategy</label>
              <select value={formData.strategy} onChange={e => setFormData({...formData, strategy: e.target.value})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none [&>option]:bg-[#0a0f2e]">
                <option value="">None</option>
                <option value="swing">Swing Trade</option>
                <option value="momentum">Momentum</option>
                <option value="value">Value Investing</option>
                <option value="growth">Growth</option>
                <option value="day">Day Trade</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Notes</label>
            <textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" rows={2} placeholder="Trade rationale..." />
          </div>
          <button type="submit" className="w-full py-3 mt-2 bg-gradient-2 rounded-lg text-white font-semibold text-[15px] shadow-[0_4px_20px_rgba(66,153,225,0.4)]">
            Log Trade
          </button>
        </form>
      </Modal>
    </div>
  );
}
