import React, { useState } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import { useRole, ROLES } from '../../context/RoleContext';
import { Download, X, Smartphone } from 'lucide-react';

export default function AppLayout({ 
  children,
  showDownloadModal,
  onOpenDownloadModal,
  onCloseDownloadModal
}) {
  const { isUser, roleConfig, activeView, setActiveView } = useRole();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0D0221] text-[#eaddff] font-lexend flex flex-col antialiased">
      
      {/* Header Superior */}
      <Header 
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        onOpenDownloadModal={onOpenDownloadModal}
      />

      {/* Estructura Principal */}
      <div className="flex-1 flex w-full">
        
        {/* Sidebar Vertical: Solo para Administradores Autorizados en modo Gestión */}
        {!isUser && (
          <Sidebar 
            isOpen={sidebarOpen} 
            onClose={() => setSidebarOpen(false)} 
          />
        )}

        {/* Área Central de Contenido */}
        <div className="flex-1 flex flex-col min-w-0">
          
          {/* Barra de Navegación Superior Moderna para Perfil de Usuario */}
          {isUser && (
            <div className="border-b border-white/10 bg-[#180736]/90 backdrop-blur-md sticky top-20 z-30 shadow-md">
              <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-start sm:justify-center overflow-x-auto gap-2 no-scrollbar">
                {roleConfig.navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveView(item.id)}
                      className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all flex items-center space-x-2 shrink-0 ${
                        isActive
                          ? 'bg-[#CCFF00] text-[#0D0221] shadow-[0_0_15px_rgba(204,255,0,0.3)] font-black scale-102'
                          : 'text-[#c4c9ac] hover:text-white hover:bg-white/5 border border-transparent'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Contenedor Principal de la Vista Activa */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
            {children}
          </main>

          {/* Footer Unificado */}
          <footer className="mt-auto border-t border-white/10 py-6 px-4 sm:px-8 text-center text-xs text-[#c4c9ac]/60 bg-[#0D0221]">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <img 
                  src="/flow_logo.svg" 
                  alt="Gymflow" 
                  className="h-5 w-auto object-contain" 
                />
                <span className="font-mono text-[11px] text-[#c4c9ac]">
                  — Gymflow · Sistema Integral de Entrenamiento & Pase Digital
                </span>
              </div>
              <div className="font-mono text-[11px]">
                © {new Date().getFullYear()} Todos los derechos reservados.
              </div>
            </div>
          </footer>

        </div>
      </div>

      {/* Modal de Descarga de APK */}
      {showDownloadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-lg bg-[#180736] border border-white/20 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
            <button
              onClick={onCloseDownloadModal}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-[#c4c9ac] hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-[#CCFF00]/10 border border-[#CCFF00]/30 text-[#CCFF00] flex items-center justify-center mx-auto">
                <Smartphone className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-audiowide text-white">APLICACIÓN MÓVIL GYMFLOW</h3>
              <p className="text-xs text-[#c4c9ac]">
                Compilada para Android Nativo (Kotlin / Jetpack Compose)
              </p>
            </div>

            <div className="space-y-3 bg-[#0D0221] p-4 rounded-2xl border border-white/10 text-xs text-[#eaddff]">
              <div className="flex items-start space-x-2">
                <span className="w-5 h-5 rounded-full bg-[#CCFF00] text-[#0D0221] font-black flex items-center justify-center shrink-0 text-[10px]">1</span>
                <span>Compilación automática de artefacto APK nativo mediante GitHub Actions.</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="w-5 h-5 rounded-full bg-[#CCFF00] text-[#0D0221] font-black flex items-center justify-center shrink-0 text-[10px]">2</span>
                <span>Directorio de descargas del servidor: <code>/descargas/gymflow.apk</code>.</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="w-5 h-5 rounded-full bg-[#CCFF00] text-[#0D0221] font-black flex items-center justify-center shrink-0 text-[10px]">3</span>
                <span>Habilita "Instalar fuentes desconocidas" en tu móvil Android para instalar.</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href="/downloads/gymflow.apk"
                download
                className="flex-1 bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-black py-3 px-4 rounded-full text-xs uppercase tracking-wider flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(204,255,0,0.3)] text-center active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>Descarga Directa (gymflow.apk)</span>
              </a>

              <button
                type="button"
                onClick={onCloseDownloadModal}
                className="py-3 px-5 rounded-full text-xs font-bold text-[#c4c9ac] hover:text-white border border-white/10"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
