import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRole } from '../../context/RoleContext';
import { Download, Menu, LogOut } from 'lucide-react';

export default function Header({ onToggleSidebar, onOpenDownloadModal }) {
  const { user, signOut } = useAuth();
  const { roleConfig, isMember } = useRole();

  return (
    <header className="sticky top-0 z-40 bg-[#0D0221]/90 border-b border-white/10 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
        {/* Izquierda: Menú móvil (solo sidebar roles) + Marca */}
        <div className="flex items-center space-x-3">
          {!isMember && (
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-label="Abrir menú de navegación"
              className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="flex items-center space-x-2.5">
            <img
              src="/flow_logo.svg"
              alt="Gymflow"
              className="h-7 sm:h-8 w-auto object-contain"
            />
            <div className="flex flex-col">
              <span className="text-xs sm:text-sm font-audiowide text-white tracking-wider">
                GYMFLOW
              </span>
              <span className="text-[10px] font-mono uppercase text-[#c4c9ac]">
                {roleConfig.name}
              </span>
            </div>
          </div>
        </div>

        {/* Derecha: Usuario + CTA secundario estilo Outline/Ghost */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {user && (
            <div className="flex items-center space-x-2 bg-[#180736] border border-white/15 px-2.5 sm:px-3 py-1.5 rounded-full">
              <div className="w-7 h-7 rounded-full bg-[#240E4B] border border-[#CCFF00]/40 text-[#CCFF00] font-bold flex items-center justify-center text-xs">
                {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
              </div>
              <span className="hidden md:block text-xs text-white font-medium max-w-[140px] truncate">
                {user.displayName || user.email?.split('@')[0]}
              </span>
              <button
                type="button"
                onClick={() => signOut()}
                aria-label="Cerrar sesión"
                title="Cerrar sesión"
                className="text-[#c4c9ac] hover:text-[#FF1744] p-1 rounded-full hover:bg-white/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenDownloadModal}
            className="inline-flex items-center space-x-1.5 bg-transparent hover:bg-[#CCFF00]/10 text-[#CCFF00] border border-[#CCFF00] px-3 sm:px-4 py-2 rounded-full font-bold text-xs transition-all active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Descargar APK</span>
            <span className="sm:hidden">APK</span>
          </button>
        </div>
      </div>
    </header>
  );
}
