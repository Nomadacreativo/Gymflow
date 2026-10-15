import React, { useState, useEffect } from 'react';
import AppLayout from './components/layout/AppLayout';
import { useRole, ROLES } from './context/RoleContext';
import { useAuth } from './context/AuthContext';
import { getAccessLogs, recordAccessLog, clearLocalAccessLogs } from './services/gymAccess';

// Vistas de Rol Administrador (Dueño)
import AdminDashboardView from './components/views/admin/AdminDashboardView';
import AdminMembersView from './components/views/admin/AdminMembersView';
import AdminCalendarView from './components/views/admin/AdminCalendarView';
import AdminSubscriptionsView from './components/views/admin/AdminSubscriptionsView';
import AdminSalesView from './components/views/admin/AdminSalesView';
import AdminStaffAccessView from './components/views/admin/AdminStaffAccessView';
import AdminTrainersView from './components/views/admin/AdminTrainersView';
import AdminTerminalsView from './components/views/admin/AdminTerminalsView';

// Vistas de Rol Staff (Recepción)
import StaffAccessView from './components/views/staff/StaffAccessView';
import StaffEnrollmentView from './components/views/staff/StaffEnrollmentView';
import StaffPosView from './components/views/staff/StaffPosView';
import StaffRelayView from './components/views/staff/StaffRelayView';

// Vistas de Rol Member (Socio)
import MemberPassView from './components/views/member/MemberPassView';
import MemberWorkoutTimerView from './components/views/member/MemberWorkoutTimerView';
import MemberAiCoachView from './components/views/member/MemberAiCoachView';
import MemberProgressView from './components/views/member/MemberProgressView';

export default function App() {
  const { user } = useAuth();
  const { currentRole, activeView } = useRole();

  // Modales globales
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);

  // Registro de accesos a torniquetes en tiempo real
  const [recentAccesses, setRecentAccesses] = useState([]);
  const [isSimulatingScan, setIsSimulatingScan] = useState(false);
  const [scanStatus, setScanStatus] = useState(null);

  // Cargar registros persistidos de accesos
  useEffect(() => {
    let mounted = true;
    async function loadLogs() {
      try {
        const logs = await getAccessLogs(12);
        if (mounted && Array.isArray(logs)) {
          setRecentAccesses(logs);
        }
      } catch (err) {
        console.warn('Error al cargar logs:', err);
      }
    }
    loadLogs();
    return () => { mounted = false; };
  }, []);

  // Simular escaneo físico en torniquete ZKTeco SpeedGate
  const handleSimulateScan = () => {
    setIsSimulatingScan(true);
    setScanStatus({ type: 'scanning', text: 'Validando credencial con Edge Connector ZKTeco LAN...' });

    setTimeout(async () => {
      setIsSimulatingScan(false);
      setScanStatus({ type: 'success', text: 'Acceso autorizado · Torniquete SpeedGate #1 Abierto' });

      const currentUserName = user?.displayName || (user?.email ? user.email.split('@')[0] : 'Socio Activo');
      const currentUserRole = user ? 'Socio Verificado' : 'Socio General';

      const newAccess = {
        id: Date.now().toString(),
        user: currentUserName,
        role: currentUserRole,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'Entrada Torniquete #1',
        status: 'Permitido'
      };

      setRecentAccesses(prev => [newAccess, ...prev.slice(0, 14)]);

      try {
        await recordAccessLog({
          userId: user?.id || 'guest_user',
          userName: currentUserName,
          role: currentUserRole,
          terminal: 'SpeedGate #1',
          status: 'Permitido'
        });
      } catch (e) {
        console.warn('Error en registro:', e);
      }

      setTimeout(() => {
        setScanStatus(null);
      }, 4000);
    }, 1100);
  };

  const handleClearHistory = () => {
    clearLocalAccessLogs();
    setRecentAccesses([]);
  };

  // Enrutador de Vistas según Control de Acceso Basado en Roles (RBAC)
  const renderRoleView = () => {
    // 1. ÁMBITO ADMIN (Dueño)
    if (currentRole === ROLES.ADMIN) {
      switch (activeView) {
        case 'panel':
          return <AdminDashboardView recentAccesses={recentAccesses} />;
        case 'miembros':
          return <AdminMembersView />;
        case 'calendar':
          return <AdminCalendarView />;
        case 'suscripciones':
          return <AdminSubscriptionsView />;
        case 'ventas':
          return <AdminSalesView />;
        case 'personal':
          return <AdminStaffAccessView />;
        case 'instructores':
          return <AdminTrainersView />;
        case 'terminales':
          return <AdminTerminalsView />;
        default:
          return <AdminDashboardView recentAccesses={recentAccesses} />;
      }
    }

    // 2. ÁMBITO STAFF (Recepción) - Métricas financieras ocultas
    if (currentRole === ROLES.STAFF) {
      switch (activeView) {
        case 'acceso':
          return (
            <StaffAccessView
              recentAccesses={recentAccesses}
              onSimulateScan={handleSimulateScan}
              isSimulatingScan={isSimulatingScan}
              onClearHistory={handleClearHistory}
            />
          );
        case 'enrolamiento':
          return <StaffEnrollmentView />;
        case 'caja':
          return <StaffPosView />;
        case 'rele':
          return <StaffRelayView />;
        case 'miembros':
          return <AdminMembersView />;
        case 'calendar':
          return <AdminCalendarView />;
        default:
          return (
            <StaffAccessView
              recentAccesses={recentAccesses}
              onSimulateScan={handleSimulateScan}
              isSimulatingScan={isSimulatingScan}
              onClearHistory={handleClearHistory}
            />
          );
      }
    }

    // 3. ÁMBITO MEMBER (Socio) - Telemetría de torniquetes y hardware oculta
    if (currentRole === ROLES.MEMBER) {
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
        default:
          return (
            <MemberPassView
              onSimulateScan={handleSimulateScan}
              isSimulatingScan={isSimulatingScan}
              scanStatus={scanStatus}
            />
          );
      }
    }

    return <AdminDashboardView recentAccesses={recentAccesses} />;
  };

  return (
    <AppLayout
      showAuthModal={showAuthModal}
      onOpenAuthModal={() => setShowAuthModal(true)}
      onCloseAuthModal={() => setShowAuthModal(false)}
      showDownloadModal={showDownloadModal}
      onOpenDownloadModal={() => setShowDownloadModal(true)}
      onCloseDownloadModal={() => setShowDownloadModal(false)}
    >
      {renderRoleView()}
    </AppLayout>
  );
}
