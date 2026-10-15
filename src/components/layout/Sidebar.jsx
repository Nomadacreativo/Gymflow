import React from 'react';
import { useRole } from '../../context/RoleContext';
import { 
  Zap, 
  Radio, 
  ShieldCheck, 
  Cpu, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle,
  X
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose }) {
  const { 
    currentRole, 
    roleConfig, 
    activeView, 
    setActiveView, 
    triggerManualRelay, 
    manualRelayActive 
  } = useRole();

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Vertical Sidebar */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#0D0221] border-r border-white/10 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Brand & Top Header */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center space-x-3">
            <img 
              src="/flow_logo.svg" 
              alt="Gymflow" 
              className="h-8 w-auto object-contain"
            />
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#180736] text-[#CCFF00] border border-[#CCFF00]/30 uppercase">
              {roleConfig.shortLabel} OS
            </span>
          </div>

          <button
            onClick={onClose}
            className="lg:hidden text-[#c4c9ac] hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Active Role Badge info */}
        <div className="px-6 py-4 bg-[#180736]/60 border-b border-white/5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#c4c9ac]">
              ÁMBITO DE SEGURIDAD
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${roleConfig.badgeColor}`}>
              {roleConfig.badge}
            </span>
          </div>
          <p className="text-xs text-white font-medium mt-1 truncate">
            {roleConfig.name}
          </p>
        </div>

        {/* Navigation List grouped by Category */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1.5 custom-scrollbar">
          {roleConfig.navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            const isSpecialAction = item.actionBtn;

            if (isSpecialAction) {
              return (
                <div key={item.id} className="pt-2 pb-1">
                  <button
                    type="button"
                    onClick={() => {
                      triggerManualRelay();
                      setActiveView(item.id);
                      if (onClose) onClose();
                    }}
                    disabled={manualRelayActive}
                    className={`w-full py-3 px-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-between transition-all shadow-md ${
                      manualRelayActive 
                        ? 'bg-amber-400 text-[#0D0221] animate-pulse'
                        : 'bg-[#180736] hover:bg-[#240E4B] text-[#CCFF00] border border-[#CCFF00]/50'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <Zap className={`w-4 h-4 ${manualRelayActive ? 'animate-spin' : 'text-[#CCFF00]'}`} />
                      <span>{manualRelayActive ? 'Relé Abierto (4s)' : item.label}</span>
                    </div>
                    <span className="text-[10px] font-mono bg-[#0D0221] px-1.5 py-0.5 rounded text-[#CCFF00]">
                      LAN
                    </span>
                  </button>
                </div>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveView(item.id);
                  if (onClose) onClose();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all group ${
                  isActive
                    ? 'bg-[#180736] text-[#CCFF00] border border-[#CCFF00]/40 shadow-[0_0_15px_rgba(204,255,0,0.15)] font-bold'
                    : 'text-[#c4c9ac] hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`p-1.5 rounded-xl transition-colors ${
                    isActive ? 'bg-[#CCFF00]/10 text-[#CCFF00]' : 'bg-white/5 text-[#c4c9ac] group-hover:text-white'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-left">{item.label}</span>
                </div>

                {item.highlight ? (
                  <span className="w-2 h-2 rounded-full bg-[#00E676] animate-ping" />
                ) : (
                  <ChevronRight className={`w-3.5 h-3.5 transition-transform ${
                    isActive ? 'text-[#CCFF00] translate-x-0.5' : 'text-white/20 group-hover:text-white/60'
                  }`} />
                )}
              </button>
            );
          })}
        </div>

        {/* Edge Connector ZKTeco Hardware Status Footer */}
        <div className="p-4 bg-[#180736]/90 border-t border-white/10 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-[#c4c9ac] flex items-center space-x-1.5">
              <Cpu className="w-3.5 h-3.5 text-[#00E5FF]" />
              <span>Edge LAN ZKTeco</span>
            </span>
            <span className="flex items-center space-x-1 text-[#00E676]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00E676] animate-pulse" />
              <span>192.168.1.120</span>
            </span>
          </div>
          <div className="text-[10px] text-[#c4c9ac]/70 flex justify-between font-mono">
            <span>Protocolo: OSDP v2 / 4370</span>
            <span className="text-[#CCFF00]">0.8ms</span>
          </div>
        </div>
      </aside>
    </>
  );
}
