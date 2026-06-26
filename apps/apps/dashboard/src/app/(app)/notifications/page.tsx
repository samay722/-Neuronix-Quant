'use client';

import React, { useState } from 'react';
import { Bell, ShieldCheck, CreditCard, Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'alert', title: 'Target Hit: NVDA', message: 'NVDA has crossed your target price of $450.00.', time: '2 mins ago', icon: AlertTriangle, color: 'bull' },
    { id: 2, type: 'ai', title: 'Portfolio Optimized', message: 'The AI agent has successfully rebalanced your tech portfolio.', time: '1 hour ago', icon: Sparkles, color: 'purple' },
    { id: 3, type: 'system', title: 'Login from new device', message: 'A new login was detected from IP 192.168.1.1', time: 'Yesterday', icon: ShieldCheck, color: 'warn' },
    { id: 4, type: 'billing', title: 'Payment Successful', message: 'Your Pro subscription has been renewed.', time: '3 days ago', icon: CreditCard, color: 'sky' },
  ]);

  const markAllAsRead = () => {
    setNotifications([]);
  };

  const removeNotification = (id: number) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl mx-auto pt-4">
      <div className="flex items-start justify-between border-b border-white/10 pb-6">
        <div>
          <h1 className="text-[24px] font-extrabold text-white mb-2 flex items-center gap-3">
            <Bell size={24} className="text-sky" />
            Notification Center
          </h1>
          <p className="text-[#94A3B8] text-[13px] font-mono">Manage your alerts, system messages, and AI updates.</p>
        </div>
        {notifications.length > 0 && (
          <button 
            onClick={markAllAsRead}
            className="text-[13px] font-semibold text-sky hover:text-white transition-colors flex items-center gap-2"
          >
            <CheckCircle2 size={16} /> Mark all as read
          </button>
        )}
      </div>

      <div className="space-y-3 relative min-h-[300px]">
        {notifications.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <Bell size={24} className="text-[#64748B]" />
            </div>
            <h3 className="text-white font-bold text-[16px] mb-1">All caught up!</h3>
            <p className="text-[#94A3B8] text-[13px]">You have no new notifications.</p>
          </div>
        ) : (
          notifications.map((n) => {
            const Icon = n.icon;
            return (
              <Card key={n.id} className="flex gap-4 p-4 hover:border-white/20 transition-all cursor-pointer bg-white/[0.02] group relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-${n.color}/10 text-${n.color}`}>
                  <Icon size={18} />
                </div>
                <div className="flex-1 pr-8">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="text-white font-bold text-[14px]">{n.title}</h4>
                    <span className="text-[#64748B] text-[11px] font-mono">{n.time}</span>
                  </div>
                  <p className="text-[#94A3B8] text-[13px]">{n.message}</p>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); removeNotification(n.id); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded hover:bg-white/10 flex items-center justify-center text-[#64748B] hover:text-white opacity-0 group-hover:opacity-100 transition-all"
                  title="Dismiss"
                >
                  ✕
                </button>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
