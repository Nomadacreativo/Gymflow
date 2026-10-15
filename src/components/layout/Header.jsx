import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRole } from '../../context/RoleContext';
import RoleSelector from './RoleSelector';
import { 
  Download, 
  Menu, 
  LogIn, 
  LogOut, 
  User, 
  ShieldCheck, 
  Smartphone,
  Sparkles
} from 'lucide-react';

export default function Header({ onToggleSidebar, onOpenAuthModal, onOpenDownloadModal }) {
  const { user, signOut } = useAuth();
  const { currentRole, isMember } = useRole();

  return (
    <header className="sticky top-0 z-40 bg-[#0D0221]/90 border-b border-white/10 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
        
        {/* Left Section: Logo & Mobile Toggle */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          {!isMember && (
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 transition-colors"
              title="Abrir menú de navegación"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="flex items-center space-x-3">
            <img 
              src="/flow_logo.svg" 
              alt="Logotipo Oficial de Gymflow" 
              className="h-8 sm:h-9 w-auto object-contain cursor-pointer"
            />
            <span className="hidden sm:inline-block text-[11px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-[#180736] text-[#CCFF00] border border-[#CCFF00]/40 tracking-wider">
              GYMFLOW PRO
            </span>
          </div>
        </div>

        {/* Center Section: Selector de Modo Demo / Rol Activo */}
        <div className="flex items-center">
          <RoleSelector />
        </div>

        {/* Right Section: CTAs with Strict Hierarchy */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          
          {/* User Authentication Status */}
          {user ? (
            <div className="flex items-center space-x-2 bg-[#180736] border border-white/15 px-3 py-1.5 rounded-full">
              <div className="w-7 h-7 rounded-full bg-[#CCFF00] text-[#0D0221] font-black flex items-center justify-center text-xs">
                {user.email ? user.email.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="hidden md:block text-left text-xs max-w-[130px] truncate">
                <span className="text-white font-semibold truncate block">
                  {user.displayName || user.email?.split('@')[0]}
                </span>
              </div>
              <button
                onClick={() => signOut()}
                title="Cerrar Sesión"
                className="text-[#c4c9ac] hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="inline-flex items-center space-x-1.5 bg-white/5 hover:bg-white/10 text-white border border-white/15 px-3 sm:px-4 py-2 rounded-full font-semibold text-xs transition-all"
            >
              <LogIn className="w-4 h-4 text-[#CCFF00]" />
              <span className="hidden sm:inline">Iniciar Sesión</span>
              <span className="sm:hidden">Acceso</span>
            </button>
          )}

          {/* CTA "Descargar APK" con Estilo Outline / Ghost Estricto (No compite con CTA sólido #CCFF00) */}
          <button 
            type="button"
            onClick={onOpenDownloadModal}
            className="inline-flex items-center space-x-2 bg-transparent hover:bg-[#CCFF00]/10 text-[#CCFF00] border border-[#CCFF00] px-3.5 sm:px-4 py-2 rounded-full font-bold text-xs transition-all active:scale-95 shadow-[0_0_10px_rgba(204,255,0,0.15)]"
          >
            <Download className="w-3.5 h-3.5 text-[#CCFF00]" />
            <span className="hidden sm:inline">Descargar APK</span>
            <span className="sm:hidden">APK</span>
          </button>
        </div>

      </div>
    </header>
  );
}
