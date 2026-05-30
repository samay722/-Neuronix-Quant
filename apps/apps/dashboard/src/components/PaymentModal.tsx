'use client';

import React, { useState } from 'react';
import { CreditCard, X, CheckCircle, ShieldCheck, Loader2, Smartphone, Wallet } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  planName: string;
  price: string;
}

type PaymentMethod = 'card' | 'upi' | 'paypal';

export function PaymentModal({ isOpen, onClose, planName, price }: PaymentModalProps) {
  const [status, setStatus] = useState<'idle' | 'processing' | 'success'>('idle');
  const [method, setMethod] = useState<PaymentMethod>('card');
  const [upiId, setUpiId] = useState('');

  const handlePay = () => {
    setStatus('processing');
    setTimeout(() => {
      setStatus('success');
      setTimeout(() => {
        onClose();
        setTimeout(() => setStatus('idle'), 300);
      }, 2000);
    }, 1500);
  };

  const handleClose = () => {
    if (status === 'processing') return;
    onClose();
    setTimeout(() => setStatus('idle'), 300);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[200] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0f172a] border border-white/10 rounded-2xl w-full max-w-md shadow-[0_0_60px_rgba(0,0,0,0.6)] overflow-hidden relative"
          >
            {/* Close */}
            {status !== 'processing' && status !== 'success' && (
              <button onClick={handleClose} className="absolute top-4 right-4 text-[#64748B] hover:text-white transition-colors z-10">
                <X size={20} />
              </button>
            )}

            {status === 'success' ? (
              <div className="p-10 flex flex-col items-center justify-center text-center space-y-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', bounce: 0.5 }}
                  className="w-16 h-16 bg-bull/20 rounded-full flex items-center justify-center text-bull mb-2"
                >
                  <CheckCircle size={32} />
                </motion.div>
                <h3 className="text-[20px] font-bold text-white">Payment Successful!</h3>
                <p className="text-[#94A3B8] text-[14px]">
                  You are now on Neuronix <strong className="text-white">{planName}</strong>. Welcome to the terminal.
                </p>
              </div>
            ) : (
              <div className="p-6">
                {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-lg bg-sky/20 flex items-center justify-center text-sky">
                    <CreditCard size={20} />
                  </div>
                  <div>
                    <h2 className="text-[18px] font-bold text-white">Upgrade to {planName}</h2>
                    <p className="text-[#94A3B8] text-[13px] font-mono">{price} / month</p>
                  </div>
                </div>

                {/* Payment Method Tabs */}
                <div className="grid grid-cols-3 gap-2 mb-6 bg-white/5 p-1 rounded-xl">
                  {[
                    { id: 'card', label: 'Card', icon: CreditCard },
                    { id: 'upi', label: 'UPI / RuPay', icon: Smartphone },
                    { id: 'paypal', label: 'PayPal', icon: Wallet },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      onClick={() => setMethod(id as PaymentMethod)}
                      className={`flex flex-col items-center gap-1 py-2.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all ${
                        method === id
                          ? 'bg-sky/20 text-sky border border-sky/30'
                          : 'text-[#64748B] hover:text-white'
                      }`}
                    >
                      <Icon size={16} />
                      {label}
                    </button>
                  ))}
                </div>

                {/* Card Form */}
                {method === 'card' && (
                  <motion.div key="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 mb-6">
                    <div>
                      <label className="block text-[12px] font-bold text-[#64748B] mb-2 uppercase tracking-wider">Card Number</label>
                      <div className="border border-white/10 rounded-lg overflow-hidden bg-black/30">
                        <input type="text" placeholder="1234 5678 9012 3456" defaultValue="4242 4242 4242 4242"
                          className="w-full px-4 py-3 bg-transparent text-white text-[14px] focus:outline-none border-b border-white/10 placeholder-[#475569]" />
                        <div className="flex">
                          <input type="text" placeholder="MM / YY" defaultValue="12/26"
                            className="w-1/2 px-4 py-3 bg-transparent text-white text-[14px] focus:outline-none border-r border-white/10 placeholder-[#475569]" />
                          <input type="text" placeholder="CVC" defaultValue="123"
                            className="w-1/2 px-4 py-3 bg-transparent text-white text-[14px] focus:outline-none placeholder-[#475569]" />
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[12px] font-bold text-[#64748B] mb-2 uppercase tracking-wider">Name on Card</label>
                      <input type="text" defaultValue="John Doe"
                        className="w-full border border-white/10 rounded-lg px-4 py-3 bg-black/30 text-white text-[14px] focus:outline-none focus:border-sky/50 transition-colors" />
                    </div>
                    {/* Card logos */}
                    <div className="flex gap-2 items-center">
                      {['VISA', 'MC', 'AMEX', 'RUPAY'].map(c => (
                        <span key={c} className="px-2 py-1 text-[9px] font-black tracking-widest bg-white/5 border border-white/10 rounded text-[#94A3B8]">{c}</span>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* UPI Form */}
                {method === 'upi' && (
                  <motion.div key="upi" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 space-y-4">
                    <div className="flex justify-center">
                      {/* QR Code Mockup */}
                      <div className="w-36 h-36 bg-white rounded-xl p-2 flex items-center justify-center">
                        <div className="w-full h-full grid grid-cols-7 gap-0.5">
                          {Array.from({ length: 49 }).map((_, i) => (
                            <div key={i} className={`rounded-sm ${Math.random() > 0.5 ? 'bg-black' : 'bg-white'}`} />
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="text-[#94A3B8] text-[12px] text-center font-mono">Scan with any UPI app (GPay, PhonePe, BHIM)</p>
                    <div className="flex items-center gap-3">
                      <div className="h-px flex-1 bg-white/10"></div>
                      <span className="text-[11px] text-[#64748B] font-mono">OR ENTER UPI ID</span>
                      <div className="h-px flex-1 bg-white/10"></div>
                    </div>
                    <input
                      type="text"
                      placeholder="yourname@upi"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full border border-white/10 rounded-lg px-4 py-3 bg-black/30 text-white text-[14px] focus:outline-none focus:border-sky/50 transition-colors font-mono"
                    />
                    <div className="flex gap-2">
                      {['GPay', 'PhonePe', 'BHIM', 'Paytm'].map(app => (
                        <span key={app} className="px-2 py-1 text-[9px] font-black tracking-widest bg-white/5 border border-white/10 rounded text-[#94A3B8]">{app}</span>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* PayPal */}
                {method === 'paypal' && (
                  <motion.div key="paypal" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
                    <div className="p-6 bg-[#003087]/10 border border-[#003087]/30 rounded-xl text-center space-y-4">
                      <div className="text-[28px] font-black tracking-tight">
                        <span className="text-[#009cde]">Pay</span><span className="text-[#003087]">Pal</span>
                      </div>
                      <p className="text-[#94A3B8] text-[13px]">You will be redirected to PayPal to complete your payment of <strong className="text-white">{price}</strong>.</p>
                      <div className="text-[11px] text-[#64748B] font-mono flex items-center justify-center gap-2">
                        <ShieldCheck size={12} /> PayPal Buyer Protection included
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Pay Button */}
                <button
                  onClick={handlePay}
                  disabled={status === 'processing' || (method === 'upi' && !upiId)}
                  className="w-full py-3.5 rounded-xl bg-sky hover:bg-sky/90 text-white font-bold text-[15px] transition-colors shadow-[0_0_15px_rgba(14,165,233,0.3)] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {status === 'processing' ? (
                    <><Loader2 size={18} className="animate-spin" /> Processing...</>
                  ) : method === 'paypal' ? (
                    'Continue to PayPal →'
                  ) : method === 'upi' ? (
                    `Pay ₹${price.replace('$', '')} via UPI`
                  ) : (
                    `Pay ${price}`
                  )}
                </button>

                <div className="mt-4 flex items-center justify-center gap-2 text-[#64748B] text-[11px] font-mono">
                  <ShieldCheck size={14} /> 256-bit SSL encrypted · PCI DSS compliant
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
