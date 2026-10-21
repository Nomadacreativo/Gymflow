import React, { useState, useEffect } from 'react';
import AppLayout from './components/layout/AppLayout';
import AuthScreen from './components/AuthScreen';
import { useRole, ROLES } from './context/RoleContext';
import { useAuth } from './context/AuthContext';
import { getAccessLogs, recordAccessLog, clearLocalAccessLogs } from './services/gymAccess';

// Vistas del Perfil de Usuario
import MemberPassView from './components/views/member/MemberPassView';
import MemberWorkoutTimerView from './components/views/member/MemberWorkoutTimerView';
import MemberAiCoachView from './components/views/member/MemberAiCoachView';
import MemberProgressView from './components/views/member/MemberProgressView';
import UserAccountView from './components/views/user/UserAccountView';

// Vistas Restringidas a Dirección General (Solo para Administrador Autorizado)
import AdminDashboardView from './components/views/admin/AdminDashboardView';
import AdminMembersView from './components/views/admin/AdminMembersView';
import AdminCalendarView from './components/views/admin/AdminCalendarView';
import AdminSubscriptionsView from './components/views/admin/AdminSubscriptionsView';
import AdminSalesView from './components/views/admin/AdminSalesView';
import AdminStaffAccessView from './components/views/admin/AdminStaffAccessView';
import AdminTrainersView from './components/views/admin/AdminTrainersView';
import AdminTerminalsView from './components/views/admin/AdminTerminalsView';

export default function App() {
  const { user, loading: authLoading } = useAuth();
  const { currentRole, activeView, isAuthorizedAdmin } = useRole();

  const [showDownloadModal, setShowDownloadModal] = useState(false);

  // Telemetría de accesos (para simulación de pase QR del socio)
  const [recentAccesses, setRecentAccesses] = useState([]);
  const [isSimulatingScan, setIsSimulatingScan] = useState(false);
  const [scanStatus, setScanStatus] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function loadLogs() {
      try {
        const logs = await getAccessLogs(8);
        if (mounted && Array.isArray(logs)) setRecentAccesses(logs);
      } catch (err) {
        console.warn('Error al cargar logs:', err);
      }
    }
    loadLogs();
    return () => { mounted = false; };
  }, []);

  const handleSimulateScan = () => {
    setIsSimulatingScan(true);
    setScanStatus({ type: 'scanning', text: 'Validando token con torniquete ZKTeco SpeedGate...' });

    setTimeout(async () => {
      setIsSimulatingScan(false);
      setScanStatus({ type: 'success', text: 'Acceso autorizado · Torniquete SpeedGate #1 Abierto' });

      const currentUserName = user?.displayName || (user?.email ? user.email.split('@')[0] : 'Usuario');
      const currentUserRole = 'Socio Verificado';

      const newAccess = {
        id: Date.now().toString(),
        user: currentUserName,
        role: currentUserRole,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'Entrada Torniquete #1',
        status: 'Permitido'
      };

      setRecentAccesses(prev => [newAccess, ...prev.slice(0, 10)]);
      await recordAccessLog({
        userId: user?.id || 'registered_user',
        userName: currentUserName,
        role: currentUserRole,
        terminal: 'SpeedGate #1',
        status: 'Permitido'
      });

      setTimeout(() => setScanStatus(null), 3500);
    }, 1000);
  };

  // 1. Si no hay usuario autenticado: Mostrar directamente la pantalla de inicio de sesión / registro
  if (!user && !authLoading) {
    return (
      <>
        <AuthScreen onOpenDownloadModal={() => setShowDownloadModal(true)} />
        
        {/* Modal de descarga de APK accesible desde la pantalla de bienvenida */}
        {showDownloadModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
            <div className="relative w-full max-w-lg bg-[#180736] border border-white/20 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-audiowide text-white">APLICACIÓN MÓVIL GYMFLOW</h3>
                <p className="text-xs text-[#c4c9ac]">
                  Compilada para Android Nativo (Kotlin / Jetpack Compose)
                </p>
              </div>

              <div className="space-y-3 bg-[#0D0221] p-4 rounded-2xl border border-white/10 text-xs text-[#eaddff]">
                <p>1. Compilación automática mediante GitHub Actions.</p>
                <p>2. Descarga directa del instalador APK para smartphones y tabletas Android.</p>
              </div>

              <div className="flex gap-3 pt-2">
                <a
                  href="/downloads/gymflow.apk"
                  download
                  className="flex-1 bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-black py-3 px-4 rounded-full text-xs uppercase tracking-wider flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(204,255,0,0.3)] text-center"
                >
                  <span>Descarga Directa (gymflow.apk)</span>
                </a>
                <button
                  type="button"
                  onClick={() => setShowDownloadModal(false)}
                  className="py-3 px-5 rounded-full text-xs font-bold text-[#c4c9ac] hover:text-white border border-white/10"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // 2. Si hay usuario autenticado: Renderizar su Perfil de Usuario (o vista de dirección si es admin autorizado)
  const renderViewContent = () => {
    // Si es administrador autorizado y ha conmutado explícitamente a modo administración
    if (isAuthorizedAdmin && currentRole === ROLES.ADMIN) {
      switch (activeView) {
        case 'panel': return <AdminDashboardView recentAccesses={recentAccesses} />;
        case 'miembros': return <AdminMembersView />;
        case 'calendar': return <AdminCalendarView />;
        case 'suscripciones': return <AdminSubscriptionsView />;
        case 'ventas': return <AdminSalesView />;
        case 'personal': return <AdminStaffAccessView />;
        case 'instructores': return <AdminTrainersView />;
        case 'terminales': return <AdminTerminalsView />;
        default: return <AdminDashboardView recentAccesses={recentAccesses} />;
      }
    }

    // Por defecto y para todos los usuarios: Módulos del "Perfil de usuario"
    switch (activeView) {
      case 'pase':
        return (
          <MemberPassView
            onSimulateScan={handleSimulateScan}
            isSimulatingScan={isSimulatingScan}
            scanStatus={scanStatus}
          />
        );
      case 'reloj':
        return <MemberWorkoutTimerView />;
      case 'coach':
        return <MemberAiCoachView />;
      case 'progreso':
        return <MemberProgressView />;
      case 'perfil':
        return <UserAccountView />;
      default:
        return (
          <MemberPassView
            onSimulateScan={handleSimulateScan}
            isSimulatingScan={isSimulatingScan}
            scanStatus={scanStatus}
          />
        );
    }
  };

  return (
    <AppLayout
      showDownloadModal={showDownloadModal}
      onOpenDownloadModal={() => setShowDownloadModal(true)}
      onCloseDownloadModal={() => setShowDownloadModal(false)}
    >
      {renderViewContent()}
    </AppLayout>
  );
}
