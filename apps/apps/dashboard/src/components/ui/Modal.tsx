import { X } from 'lucide-react';

export function Modal({ 
  isOpen, 
  onClose, 
  title, 
  children 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  title: string; 
  children: React.ReactNode; 
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[500] flex items-center justify-center p-4">
      <div className="bg-[#080e1f] border border-white/10 rounded-[28px] shadow-[0_20px_60px_rgba(0,0,0,0.6)] w-full max-w-[560px] max-h-[85vh] overflow-y-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
        <div className="px-7 pt-6 flex justify-between items-center">
          <h3 className="text-lg font-bold">{title}</h3>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 border border-white/10 text-[#a0aec0] flex items-center justify-center transition-colors hover:bg-[#fc8181]/10 hover:text-[#fc8181]"
          >
            <X size={16} />
          </button>
        </div>
        <div className="p-7">
          {children}
        </div>
      </div>
    </div>
  );
}
