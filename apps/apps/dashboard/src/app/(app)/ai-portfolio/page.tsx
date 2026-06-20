'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Sparkles } from 'lucide-react';

export default function AIPortfolioPage() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [formData, setFormData] = useState({
    capital: '50000',
    risk: 'medium',
    horizon: '5'
  });

  const handleBuild = async () => {
    setLoading(true);
    try {
      const res = await api.post('/portfolio/ai-build', {
        capital: parseFloat(formData.capital),
        risk: formData.risk,
        horizon: parseInt(formData.horizon)
      });
      setData(res);
    } catch (error: any) {
      alert(error.detail || 'Failed to build AI portfolio');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 fade-in duration-500">
      <div className="mb-6">
        <h2 className="text-[22px] font-bold">AI Portfolio Builder</h2>
        <p className="text-[#a0aec0] text-[13px] mt-1">Let AI construct your optimal investment portfolio</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Build Parameters" />
          <CardBody className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Investment Capital ($)</label>
              <input 
                type="number" 
                value={formData.capital}
                onChange={e => setFormData({...formData, capital: e.target.value})}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none" 
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Risk Profile</label>
              <select 
                value={formData.risk}
                onChange={e => setFormData({...formData, risk: e.target.value})}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none [&>option]:bg-[#0a0f2e]"
              >
                <option value="low">Conservative (Low Risk)</option>
                <option value="medium">Balanced (Medium)</option>
                <option value="high">Growth (High Risk)</option>
                <option value="aggressive">Aggressive</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#a0aec0] mb-1.5 uppercase tracking-widest">Investment Horizon (Years)</label>
              <select 
                value={formData.horizon}
                onChange={e => setFormData({...formData, horizon: e.target.value})}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-sm focus:border-[#4299e1] outline-none [&>option]:bg-[#0a0f2e]"
              >
                <option value="1">1 Year (Short Term)</option>
                <option value="3">3 Years (Medium Term)</option>
                <option value="5">5 Years (Long Term)</option>
                <option value="10">10 Years (Very Long Term)</option>
                <option value="20">20+ Years (Retirement)</option>
              </select>
            </div>
            <button 
              onClick={handleBuild}
              disabled={loading}
              className="w-full py-3.5 mt-2 bg-gradient-2 rounded-lg text-white font-semibold text-[15px] shadow-[0_4px_20px_rgba(66,153,225,0.4)] hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  Building portfolio...
                </>
              ) : (
                <>
                  <Sparkles size={18} /> Build My Portfolio
                </>
              )}
            </button>
          </CardBody>
        </Card>

        {data && (
          <Card className="animate-in fade-in slide-in-from-right-8 duration-500">
            <CardHeader 
              title="Generated Portfolio" 
              action={<Badge variant={data.risk_profile === 'aggressive' ? 'bear' : data.risk_profile === 'high' ? 'warn' : 'sky'}>{data.risk_profile?.toUpperCase()}</Badge>} 
            />
            <CardBody>
              <div className="text-[13px] text-[#a0aec0] mb-4 pb-4 border-b border-white/10">{data.strategy_description}</div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="pb-2 px-2 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Symbol</th>
                      <th className="pb-2 px-2 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Weight</th>
                      <th className="pb-2 px-2 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Amount</th>
                      <th className="pb-2 px-2 text-[11px] font-bold text-[#a0aec0] uppercase tracking-wider">Rationale</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.portfolio || []).map((p: any) => (
                      <tr key={p.symbol} className="border-b border-white/5 last:border-0">
                        <td className="py-3 px-2 font-bold text-[#63b3ed]">{p.symbol}</td>
                        <td className="py-3 px-2"><Badge variant="sky">{p.weight_pct}%</Badge></td>
                        <td className="py-3 px-2 font-mono">${p.dollar_amount?.toLocaleString()}</td>
                        <td className="py-3 px-2 text-[12px] text-[#a0aec0] leading-tight">{p.rationale}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10">
                <strong className="text-[13px] block mb-3">Sector Exposure</strong>
                <div className="space-y-3">
                  {(data.sector_exposure || []).map((s: any) => (
                    <div key={s.sector} className="flex items-center gap-3">
                      <div className="flex-1 text-[13px] text-[#a0aec0]">{s.sector}</div>
                      <div className="flex-2 w-full max-w-[150px]">
                        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-2 rounded-full" style={{ width: `${s.weight_pct}%` }} />
                        </div>
                      </div>
                      <div className="w-10 text-right text-[13px] font-mono font-bold text-[#f0f4ff]">{s.weight_pct}%</div>
                    </div>
                  ))}
                </div>
              </div>
            </CardBody>
          </Card>
        )}
      </div>

      {data?.ai_analysis && (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
          <CardHeader title="🤖 AI Analysis" />
          <CardBody>
            <p className="text-sm leading-relaxed text-[#a0aec0]">{data.ai_analysis}</p>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
