import React from 'react';
import { useRole } from '../../context/RoleContext';
import { ChevronRight, Building2, X } from 'lucide-react';

export default function Sidebar({ isOpen, onClose }) {
  const { roleConfig, activeView, setActiveView, gymConfig } = useRole();

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#0D0221] border-r border-white/10 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Cabecera de marca */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center space-x-3">
            <img
              src="/flow_logo.svg"
              alt="Gymflow"
              className="h-8 w-auto object-contain"
            />
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#180736] text-[#CCFF00] border border-[#CCFF00]/30 uppercase">
              {roleConfig.shortLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú lateral"
            className="lg:hidden text-[#c4c9ac] hover:text-white p-2 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Información real de sede y rol */}
        <div className="px-6 py-4 bg-[#180736]/60 border-b border-white/5 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#c4c9ac]">
              SEDE ACTIVA
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${roleConfig.badgeColor}`}>
              {roleConfig.badge}
            </span>
          </div>
          <p className="text-xs text-white font-semibold truncate flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-[#00E5FF] shrink-0" />
            <span className="truncate">{gymConfig.name}</span>
          </p>
        </div>

        {/* Navegación por rol */}
        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1.5 no-scrollbar">
          {roleConfig.navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveView(item.id);
                  if (onClose) onClose();
                }}
                className={`w-full min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all group ${
                  isActive
                    ? 'bg-[#180736] text-[#CCFF00] border border-[#CCFF00]/40 shadow-[0_0_15px_rgba(204,255,0,0.12)] font-bold'
                    : 'text-[#c4c9ac] hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div
                    className={`p-1.5 rounded-xl transition-colors shrink-0 ${
                      isActive ? 'bg-[#CCFF00]/10 text-[#CCFF00]' : 'bg-white/5 text-[#c4c9ac] group-hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-left truncate">{item.label}</span>
                </div>

                {item.highlight ? (
                  <span className="w-2 h-2 rounded-full bg-[#00E676] shrink-0" />
                ) : (
                  <ChevronRight
                    className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                      isActive ? 'text-[#CCFF00] translate-x-0.5' : 'text-white/20 group-hover:text-white/60'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Pie operativo con aforo real desde gymflow_gyms */}
        <div className="p-4 bg-[#180736]/90 border-t border-white/10 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-[#c4c9ac]">Aforo en sede</span>
            <span className="text-[#CCFF00] font-bold tabular-nums">
              {gymConfig.activeOccupancy} / {gymConfig.maxCapacity}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#240E4B] overflow-hidden">
            <div
              className="h-full bg-[#CCFF00] transition-all"
              style={{
                width: `${Math.min(100, Math.round((gymConfig.activeOccupancy / Math.max(1, gymConfig.maxCapacity)) * 100))}%`
              }}
            />
          </div>
        </div>
      </aside>
    </>
  );
}
