'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Bell, Plus, Trash2, Zap } from 'lucide-react';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    symbol: '',
    alert_type: 'price_above',
    target_price: '',
    percent_change: '',
    message: ''
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await api.get('/alerts/');
      setAlerts(result as any);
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
      await api.post('/alerts/', {
        ...formData,
        target_price: formData.target_price ? parseFloat(formData.target_price) : null,
        percent_change: formData.percent_change ? parseFloat(formData.percent_change) : null,
      });
      setIsModalOpen(false);
      fetchData();
      setFormData({ symbol: '', alert_type: 'price_above', target_price: '', percent_change: '', message: '' });
    } catch (error: any) {
      alert(error.detail || 'Failed to add alert');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this alert?')) return;
    try {
      await api.delete(`/alerts/${id}`);
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleCheckAlerts = async () => {
    try {
      const res = await api.get('/alerts/check');
      if (res.triggered && res.triggered.length > 0) {
        alert(`Triggered alerts:\n${res.triggered.map((a: any) => `${a.symbol}: ${a.alert_type}`).join('\n')}`);
        fetchData();
      } else {
        alert('No alerts triggered at this time.');
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="space-y-6 fade-in duration-500">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-[22px] font-bold">Price Alerts</h2>
          <p className="text-[#a0aec0] text-[13px] mt-1">Get notified when your conditions trigger</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleCheckAlerts}
            className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-white/10 hover:text-white transition-all text-[#a0aec0]"
          >
            <Zap size={16} /> Check Alerts
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-gradient-2 px-4 py-2 rounded-lg text-sm font-semibold shadow-[0_4px_16px_rgba(66,153,225,0.3)] hover:-translate-y-0.5 transition-all text-white"
          >
            <Plus size={16} /> New Alert
          </button>
        </div>
      </div>

      <Card>
        <CardHeader title="Active Alerts" />
        <CardBody className="pt-2">
          {loading ? (
            <div className="text-center py-10 text-[#a0aec0]">Loading...</div>
          ) : alerts.length === 0 ? (
            <div className="text-center py-16">
              <Bell size={48} className="mx-auto mb-4 opacity-50 text-[#a0aec0]" />
              <h3 className="text-base font-semibold text-[#f0f4ff] mb-2">No alerts set</h3>
              <p className="text-sm text-[#a0aec0]">Create price alerts to monitor your stocks</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {alerts.map((a: any) => (
                <div key={a.id} className="py-4 flex justify-between items-center group">
                  <div>
                    <div className="flex gap-3 items-center mb-1">
                      <span className="font-mono font-bold text-[15px] text-[#f0f4ff]">{a.symbol}</span>
                      <Badge variant={a.is_active ? 'bull' : 'warn'}>
                        {a.is_active ? 'ACTIVE' : 'TRIGGERED'}
                      </Badge>
                    </div>
                    <div className="text-sm text-[#a0aec0]">
                      {a.alert_type.replace(/_/g, ' ').toUpperCase()} @ ${a.target_price || '—'}
                      {a.message && ` · ${a.message}`}
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete(a.id)}
                    className="p-2 rounded bg-[#fc8181]/10 text-[#fc8181] opacity-0 group-hover:opacity-100 transition-all hover:bg-[#fc8181]/20"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Price Alert">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Symbol</label>
            <input required value={formData.symbol} onChange={e => setFormData({...formData, symbol: e.target.value.toUpperCase()})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" placeholder="AAPL" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Alert Type</label>
            <select value={formData.alert_type} onChange={e => setFormData({...formData, alert_type: e.target.value})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none [&>option]:bg-[#0a0f2e]">
              <option value="price_above">Price rises above target</option>
              <option value="price_below">Price falls below target</option>
              <option value="percent_change">Percent change from price</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Target Price ($)</label>
            <input type="number" step="0.01" value={formData.target_price} onChange={e => setFormData({...formData, target_price: e.target.value})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" placeholder="150.00" />
          </div>
          {formData.alert_type === 'percent_change' && (
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Percent Change (%)</label>
              <input type="number" step="0.1" value={formData.percent_change} onChange={e => setFormData({...formData, percent_change: e.target.value})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" placeholder="5" />
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Custom Message (optional)</label>
            <input value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" placeholder="AAPL hit target price!" />
          </div>
          <button type="submit" className="w-full py-3 mt-2 bg-gradient-2 rounded-lg text-white font-semibold text-[15px] shadow-[0_4px_20px_rgba(66,153,225,0.4)]">
            Set Alert
          </button>
        </form>
      </Modal>
    </div>
  );
}
