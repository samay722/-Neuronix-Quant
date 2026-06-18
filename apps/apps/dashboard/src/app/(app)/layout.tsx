import { Sidebar } from '@/components/Sidebar';
import { Topbar } from '@/components/Topbar';
import { WebSocketProvider } from '@/context/WebSocketContext';
import { Toaster } from 'react-hot-toast';
import { LiveTicker } from '@/components/LiveTicker';
import { LiveTVWidget } from '@/components/LiveTVWidget';

import { CommandProvider } from '@/context/CommandContext';
import { CommandPalette } from '@/components/CommandPalette';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <WebSocketProvider>
      <CommandProvider>
        <div className="flex min-h-screen bg-bg-base overflow-hidden">
          <Sidebar />
          <main className="flex-1 ml-[260px] h-screen overflow-y-auto relative z-[1] flex flex-col">
            <LiveTicker />
            <Topbar />
            <div className="p-8 pb-20 flex-1 w-full max-w-[1600px] mx-auto flex flex-col">
              <div className="flex-1">
                {children}
              </div>
              
              {/* Global Terminal Notice (Moved to bottom) */}
              <div className="mt-12 bg-warn/10 border border-warn/20 rounded-lg px-4 py-3 flex items-start gap-3 w-full shrink-0">
                <span className="text-warn font-mono font-bold text-[14px] animate-pulse mt-0.5">&gt;_</span>
                <span className="text-[#94A3B8] font-mono text-[12px] tracking-widest uppercase leading-relaxed">
                  <strong className="text-white font-bold">Notice:</strong> This feed currently uses a simulated AI data source for demonstration purposes. In a production environment, this would be wired to a live SEC Edgar or Quiver Quantitative websocket feed.
                </span>
              </div>
            </div>
          </main>
          <LiveTVWidget />
          <CommandPalette />
          <Toaster 
            position="bottom-right" 
            toastOptions={{
              style: { 
                background: 'rgba(10, 22, 40, 0.8)', 
                color: '#F8FAFC', 
                border: '1px solid rgba(255,255,255,0.08)',
                backdropFilter: 'blur(12px)',
                fontFamily: 'Inter',
                fontSize: '13px',
                borderRadius: '8px'
              }
            }} 
          />
        </div>
      </CommandProvider>
    </WebSocketProvider>
  );
}
