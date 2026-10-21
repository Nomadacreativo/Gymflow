import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRole, ROLES } from '../../context/RoleContext';
import { 
  Download, 
  Menu, 
  LogOut, 
  User, 
  ShieldCheck, 
  Smartphone,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';

export default function Header({ onToggleSidebar, onOpenDownloadModal }) {
  const { user, signOut } = useAuth();
  const { currentRole, switchRole, isAuthorizedAdmin, isUser } = useRole();

  return (
    <header className="sticky top-0 z-40 bg-[#0D0221]/90 border-b border-white/10 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
        
        {/* Sección Izquierda: Logotipo e Identidad */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          {!isUser && (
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
              className="h-8 sm:h-9 w-auto object-contain"
            />
            <div className="flex flex-col">
              <span className="text-xs sm:text-sm font-audiowide text-white tracking-wider">
                GYMFLOW
              </span>
              <span className="text-[10px] font-mono uppercase text-[#CCFF00]">
                {isUser ? 'Perfil de usuario' : 'Gestión de Dirección'}
              </span>
            </div>
          </div>
        </div>

        {/* Sección Central: Alternador Exclusivo para Administrador Autorizado */}
        <div className="flex items-center">
          {isAuthorizedAdmin && (
            <button
              type="button"
              onClick={() => switchRole(isUser ? ROLES.ADMIN : ROLES.USER)}
              className="px-3 py-1.5 rounded-full text-xs font-mono font-bold border transition-all flex items-center space-x-1.5 bg-[#180736] text-[#00E5FF] border-[#00E5FF]/40 hover:bg-[#240E4B]"
              title="Alternar entre Perfil de Usuario y Panel Administrativo"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {isUser ? 'Ir a Panel de Dirección' : 'Volver a Perfil de Usuario'}
              </span>
              <span className="sm:hidden">
                {isUser ? 'Dirección' : 'Perfil'}
              </span>
            </button>
          )}
        </div>

        {/* Sección Derecha: Usuario y CTA Ghost "Descargar APK" */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          
          {/* Identificación de Usuario y Cerrar Sesión */}
          {user && (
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
          )}

          {/* CTA Ghost "Descargar APK" */}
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
