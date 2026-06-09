'use client';

import { useState, useRef, useEffect } from 'react';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { BookOpen, User, ArrowUp, Zap } from 'lucide-react';

export default function RAGPage() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<any[]>([
    {
      role: 'ai',
      text: "👋 **Welcome to Document Q&A!**\n\nI can answer questions based on the ingested financial documents and reports in your knowledge base.\n\nTry asking:\n• \"What is the company's dividend policy?\"\n• \"Summarize the risk factors from the latest 10-K\"\n• \"What are the revenue growth projections?\""
    }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!question.trim()) return;

    const userMsg = { role: 'user', text: question };
    
    setMessages(prev => [...prev, userMsg]);
    setQuestion('');
    setLoading(true);

    try {
      const data = await api.post('/rag/', { question: userMsg.text });
      setMessages(prev => [...prev, { 
        role: 'ai', 
        text: data.answer,
        sources: data.sources 
      }]);
    } catch (error: any) {
      setMessages(prev => [...prev, { role: 'ai', text: `Error: ${error.detail || error.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  const formatText = (text: string) => {
    return text.split('\n').map((line, i) => (
      <span key={i}>
        {line.split('**').map((part, j) => j % 2 === 1 ? <strong key={j}>{part}</strong> : part)}
        <br />
      </span>
    ));
  };

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col fade-in duration-500">
      <div className="mb-4 shrink-0">
        <h2 className="text-[22px] font-bold">Document Q&A (RAG)</h2>
        <p className="text-[#a0aec0] text-[13px] mt-1">Ask questions and get answers sourced from your financial documents</p>
      </div>

      <Card className="flex-1 flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''} animate-in fade-in slide-in-from-bottom-2`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'ai' ? 'bg-gradient-3' : 'bg-gradient-1'}`}>
                {msg.role === 'ai' ? <BookOpen size={20} className="text-white" /> : <User size={20} className="text-white" />}
              </div>
              <div className="flex flex-col">
                <div className={`max-w-[100%] p-4 rounded-2xl text-[14px] leading-relaxed ${
                  msg.role === 'ai' 
                    ? 'bg-[#0c142d] border border-white/10 text-[#f0f4ff]' 
                    : 'bg-[#4299e1]/15 border border-[#4299e1]/20 text-[#f0f4ff]'
                }`}>
                  {formatText(msg.text)}
                </div>
                {msg.sources > 0 && (
                  <div className="mt-2 text-[11px] text-[#48bb78] font-mono ml-2">
                    ✓ Sourced from {msg.sources} document chunk{msg.sources > 1 ? 's' : ''}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-4 animate-in fade-in">
              <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-gradient-3">
                <BookOpen size={20} className="text-white" />
              </div>
              <div className="max-w-[75%] p-4 rounded-2xl bg-[#0c142d] border border-white/10 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-[#48bb78] rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-[#48bb78] rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 bg-[#48bb78] rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="shrink-0 p-5 border-t border-white/10 bg-[#0c142d]/50 rounded-b-2xl">
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <textarea 
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask about your financial documents..." 
                rows={1}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm focus:border-[#48bb78] outline-none resize-none min-h-[46px] max-h-[120px]"
              />
            </div>
            <button 
              onClick={handleSend}
              disabled={loading || !question.trim()}
              className="w-[46px] h-[46px] flex items-center justify-center bg-gradient-3 rounded-xl text-white shadow-[0_4px_16px_rgba(72,187,120,0.3)] hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 transition-all"
            >
              <ArrowUp size={20} />
            </button>
          </div>
          
          <div className="mt-3 flex items-center gap-2 flex-wrap text-xs text-[#a0aec0]">
            <span className="flex items-center gap-1 text-[#48bb78]"><Zap size={12} /> Try:</span>
            {['Summarize the latest earnings call', 'What are the main risk factors?', 'Detail the revenue breakdown'].map(q => (
              <button 
                key={q}
                onClick={() => setQuestion(q)}
                className="px-2.5 py-1 bg-white/5 rounded-md hover:bg-white/10 hover:text-white transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
