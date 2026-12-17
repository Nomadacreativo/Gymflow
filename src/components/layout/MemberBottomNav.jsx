import React from 'react';
import { useRole } from '../../context/RoleContext';

export default function MemberBottomNav() {
  const { roleConfig, activeView, setActiveView } = useRole();

  return (
    <nav
      aria-label="Navegación principal del socio"
      className="fixed bottom-0 inset-x-0 z-40 bg-[#0D0221]/95 backdrop-blur-xl border-t border-white/10 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-lg mx-auto px-2 py-2 flex items-center justify-around gap-1 overflow-x-auto no-scrollbar">
        {roleConfig.navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              className={`min-w-[58px] min-h-[48px] flex-1 flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-1.5 transition-all ${
                isActive
                  ? 'bg-[#CCFF00]/15 text-[#CCFF00] border border-[#CCFF00]/35'
                  : 'text-[#c4c9ac] hover:text-white border border-transparent'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold leading-none truncate">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
