'use client';

import React, { useState } from 'react';
import { Settings, User, Lock, Key, Bell, Palette } from 'lucide-react';
import { Card } from '@/components/ui/Card';

type Tab = 'profile' | 'security' | 'api' | 'preferences' | 'appearance';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('profile');

  const renderContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-6 animate-fade-in">
            <Card>
              <h3 className="text-[16px] font-bold text-white mb-4">Profile Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-[12px] font-bold text-[#64748B] mb-2 uppercase tracking-wider">Display Name</label>
                  <input type="text" defaultValue="QuantTrader99" className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white text-[14px] focus:border-sky focus:outline-none transition-colors" />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#64748B] mb-2 uppercase tracking-wider">Email Address</label>
                  <input type="email" defaultValue="trader@neuronix.app" className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white text-[14px] focus:border-sky focus:outline-none transition-colors" disabled />
                </div>
                <button className="px-6 py-2 bg-sky text-white rounded-lg font-bold text-[13px] hover:bg-sky/90 transition-colors">
                  Save Changes
                </button>
              </div>
            </Card>
          </div>
        );
      case 'security':
        return (
          <div className="space-y-6 animate-fade-in">
            <Card>
              <h3 className="text-[16px] font-bold text-white mb-4">Security Settings</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-white/10 rounded-lg bg-white/[0.02]">
                  <div>
                    <div className="text-[14px] font-bold text-white">Two-Factor Authentication</div>
                    <div className="text-[12px] text-[#94A3B8]">Secure your account with 2FA.</div>
                  </div>
                  <button className="px-4 py-1.5 bg-bull/20 text-bull border border-bull/50 hover:bg-bull/30 rounded text-[12px] font-bold transition-colors">
                    Enable
                  </button>
                </div>
                <button className="text-[13px] font-bold text-sky hover:text-white transition-colors">Change Password</button>
              </div>
            </Card>
          </div>
        );
      case 'api':
        return (
          <div className="space-y-6 animate-fade-in">
            <Card>
              <h3 className="text-[16px] font-bold text-white mb-4">Trading Account Connection</h3>
              <div className="p-4 border border-white/10 rounded-lg bg-white/[0.02] flex items-center justify-between mb-4">
                <div>
                  <div className="text-[14px] font-bold text-white">Alpaca Markets</div>
                  <div className="text-[12px] text-bull">Connected (Paper Trading)</div>
                </div>
                <button className="px-4 py-1.5 border border-white/10 hover:bg-white/5 rounded text-white text-[12px] font-bold transition-colors">
                  Disconnect
                </button>
              </div>
              <div className="p-4 border border-white/10 rounded-lg bg-white/[0.02] flex items-center justify-between">
                <div>
                  <div className="text-[14px] font-bold text-white">Binance</div>
                  <div className="text-[12px] text-[#94A3B8]">Not Connected</div>
                </div>
                <button className="px-4 py-1.5 bg-sky text-white hover:bg-sky/90 rounded text-[12px] font-bold transition-colors">
                  Connect
                </button>
              </div>
            </Card>
          </div>
        );
      case 'preferences':
        return (
          <div className="space-y-6 animate-fade-in">
            <Card>
              <h3 className="text-[16px] font-bold text-white mb-4">General Preferences</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-[12px] font-bold text-[#64748B] mb-2 uppercase tracking-wider">Default Currency</label>
                  <select className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white text-[14px] focus:border-sky focus:outline-none transition-colors">
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#64748B] mb-2 uppercase tracking-wider">Timezone</label>
                  <select className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white text-[14px] focus:border-sky focus:outline-none transition-colors">
                    <option value="EST">Eastern Time (EST)</option>
                    <option value="UTC">Coordinated Universal Time (UTC)</option>
                  </select>
                </div>
              </div>
            </Card>
          </div>
        );
      case 'appearance':
        return (
          <div className="space-y-6 animate-fade-in">
            <Card>
              <h3 className="text-[16px] font-bold text-white mb-4">Appearance</h3>
              <p className="text-[#94A3B8] text-[13px] mb-4">Customize the look and feel of your terminal.</p>
              <div className="flex items-center gap-4">
                <button className="flex-1 py-4 border-2 border-sky bg-sky/10 rounded-lg text-white font-bold text-[14px]">
                  Dark Mode
                </button>
                <button className="flex-1 py-4 border border-white/10 bg-white/[0.02] hover:bg-white/5 rounded-lg text-[#94A3B8] hover:text-white font-bold text-[14px] transition-colors opacity-50 cursor-not-allowed">
                  Light Mode (Coming Soon)
                </button>
              </div>
            </Card>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto pt-4">
      <div className="border-b border-white/10 pb-6 mb-6">
        <h1 className="text-[24px] font-extrabold text-white mb-2 flex items-center gap-3">
          <Settings size={24} className="text-[#64748B]" />
          Platform Settings
        </h1>
        <p className="text-[#94A3B8] text-[13px] font-mono">Manage your account, API keys, and preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Settings Navigation */}
        <div className="col-span-1 space-y-1">
          <button 
            onClick={() => setActiveTab('profile')}
            className={`w-full text-left px-4 py-2 rounded-lg font-bold text-[13px] flex items-center gap-2 transition-colors ${activeTab === 'profile' ? 'bg-white/10 text-white' : 'hover:bg-white/5 text-[#94A3B8] hover:text-white'}`}
          >
            <User size={16} /> Profile
          </button>
          <button 
            onClick={() => setActiveTab('security')}
            className={`w-full text-left px-4 py-2 rounded-lg font-bold text-[13px] flex items-center gap-2 transition-colors ${activeTab === 'security' ? 'bg-white/10 text-white' : 'hover:bg-white/5 text-[#94A3B8] hover:text-white'}`}
          >
            <Lock size={16} /> Security
          </button>
          <button 
            onClick={() => setActiveTab('api')}
            className={`w-full text-left px-4 py-2 rounded-lg font-bold text-[13px] flex items-center gap-2 transition-colors ${activeTab === 'api' ? 'bg-white/10 text-white' : 'hover:bg-white/5 text-[#94A3B8] hover:text-white'}`}
          >
            <Key size={16} /> API Keys
          </button>
          <button 
            onClick={() => setActiveTab('preferences')}
            className={`w-full text-left px-4 py-2 rounded-lg font-bold text-[13px] flex items-center gap-2 transition-colors ${activeTab === 'preferences' ? 'bg-white/10 text-white' : 'hover:bg-white/5 text-[#94A3B8] hover:text-white'}`}
          >
            <Bell size={16} /> Preferences
          </button>
          <button 
            onClick={() => setActiveTab('appearance')}
            className={`w-full text-left px-4 py-2 rounded-lg font-bold text-[13px] flex items-center gap-2 transition-colors ${activeTab === 'appearance' ? 'bg-white/10 text-white' : 'hover:bg-white/5 text-[#94A3B8] hover:text-white'}`}
          >
            <Palette size={16} /> Appearance
          </button>
        </div>

        {/* Settings Content */}
        <div className="col-span-3 space-y-6">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
