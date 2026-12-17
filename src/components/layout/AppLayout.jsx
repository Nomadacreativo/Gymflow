import React, { useState } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import MemberBottomNav from './MemberBottomNav';
import { useRole } from '../../context/RoleContext';
import { Download, X, Smartphone } from 'lucide-react';

export default function AppLayout({
  children,
  showDownloadModal,
  onOpenDownloadModal,
  onCloseDownloadModal
}) {
  const { isMember } = useRole();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0D0221] text-[#eaddff] font-lexend flex flex-col antialiased">
      <Header
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        onOpenDownloadModal={onOpenDownloadModal}
      />

      <div className="flex-1 flex w-full">
        {/* Sidebar izquierdo exclusivo para superadmin y staff */}
        {!isMember && (
          <Sidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
        )}

        <div className={`flex-1 flex flex-col min-w-0 ${isMember ? 'pb-24' : ''}`}>
          <main
            className={`flex-1 w-full mx-auto ${
              isMember
                ? 'max-w-lg px-4 py-5 no-scrollbar'
                : 'max-w-7xl p-4 sm:p-6 lg:p-8'
            }`}
          >
            {children}
          </main>

          {!isMember && (
            <footer className="mt-auto border-t border-white/10 py-5 px-4 sm:px-8 text-xs text-[#c4c9ac]/70 bg-[#0D0221]">
              <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
                <span className="font-mono text-[11px]">
                  Gymflow OS · Gestión Biométrica ZKTeco y Entrenamiento IA
                </span>
                <span className="font-mono text-[11px]">
                  © {new Date().getFullYear()} Todos los derechos reservados
                </span>
              </div>
            </footer>
          )}
        </div>
      </div>

      {/* Navegación inferior móvil exclusiva para member (PWA / App Socio) */}
      {isMember && <MemberBottomNav />}

      {showDownloadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-[#180736] border border-white/15 rounded-3xl p-6 space-y-5 shadow-2xl">
            <button
              type="button"
              onClick={onCloseDownloadModal}
              aria-label="Cerrar ventana"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-[#c4c9ac] hover:text-white flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-[#240E4B] border border-[#CCFF00]/30 text-[#CCFF00] flex items-center justify-center mx-auto">
                <Smartphone className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-audiowide text-white">APP MÓVIL GYMFLOW</h3>
              <p className="text-xs text-[#c4c9ac]">
                Instala la aplicación en tu dispositivo Android o agrégala como PWA desde tu navegador.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href="/downloads/gymflow.apk"
                download
                className="flex-1 bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-black py-3 px-4 rounded-full text-xs uppercase tracking-wider flex items-center justify-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Descargar APK</span>
              </a>
              <button
                type="button"
                onClick={onCloseDownloadModal}
                className="py-3 px-5 rounded-full text-xs font-bold text-[#c4c9ac] hover:text-white border border-white/15"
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
