import React, { useState, lazy, Suspense } from 'react';
import AppLayout from './components/layout/AppLayout';
import { useRole, ROLES } from './context/RoleContext';
import { useAuth } from './context/AuthContext';

// Carga diferida por rol (Code-Splitting) para minimizar el bundle inicial
const AuthScreen = lazy(() => import('./components/AuthScreen'));

// Vistas exclusivas del Socio (member)
const MemberPassView = lazy(() => import('./components/views/member/MemberPassView'));
const MemberWorkoutTimerView = lazy(() => import('./components/views/member/MemberWorkoutTimerView'));
const MemberAiCoachView = lazy(() => import('./components/views/member/MemberAiCoachView'));
const MemberProgressView = lazy(() => import('./components/views/member/MemberProgressView'));
const UserAccountView = lazy(() => import('./components/views/user/UserAccountView'));

// Vistas Operativas (staff / superadmin)
const StaffAccessView = lazy(() => import('./components/views/staff/StaffAccessView'));
const StaffPosView = lazy(() => import('./components/views/staff/StaffPosView'));

// Vistas Dirección General (superadmin)
const AdminDashboardView = lazy(() => import('./components/views/admin/AdminDashboardView'));
const AdminMembersView = lazy(() => import('./components/views/admin/AdminMembersView'));
const AdminCalendarView = lazy(() => import('./components/views/admin/AdminCalendarView'));
const AdminSubscriptionsView = lazy(() => import('./components/views/admin/AdminSubscriptionsView'));
const AdminSalesView = lazy(() => import('./components/views/admin/AdminSalesView'));
const AdminStaffAccessView = lazy(() => import('./components/views/admin/AdminStaffAccessView'));
const AdminTerminalsView = lazy(() => import('./components/views/admin/AdminTerminalsView'));
const AdminGeminiView = lazy(() => import('./components/views/admin/AdminGeminiView'));

function ViewSkeleton({ fullscreen = false }) {
  return (
    <div
      className={
        fullscreen
          ? 'min-h-screen bg-[#0D0221] flex flex-col items-center justify-center p-6 text-center'
          : 'py-16 flex flex-col items-center justify-center text-center'
      }
      role="status"
      aria-label="Cargando módulo"
    >
      <div className="font-audiowide text-2xl tracking-widest text-[#CCFF00] animate-pulse">
        GYMFLOW
      </div>
      <div className="mt-3 w-36 h-1 rounded-full bg-[#240E4B] overflow-hidden">
        <div className="w-1/2 h-full bg-[#CCFF00] animate-pulse rounded-full" />
      </div>
    </div>
  );
}

export default function App() {
  const { user, loading: authLoading } = useAuth();
  const { currentRole, activeView } = useRole();
  const [showDownloadModal, setShowDownloadModal] = useState(false);

  if (authLoading) {
    return <ViewSkeleton fullscreen />;
  }

  if (!user) {
    return (
      <Suspense fallback={<ViewSkeleton fullscreen />}>
        <AuthScreen onOpenDownloadModal={() => setShowDownloadModal(true)} />

        {showDownloadModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
            <div className="relative w-full max-w-lg bg-[#180736] border border-white/20 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
              <div className="text-center space-y-1.5">
                <h3 className="text-2xl font-audiowide uppercase text-white">APP ANDROID GYMFLOW</h3>
                <p className="text-xs text-[#c4c9ac]">
                  Aplicación nativa para socios y terminales móviles
                </p>
              </div>

              <div className="space-y-2.5 bg-[#0D0221] p-4 rounded-2xl border border-white/10 text-xs text-[#eaddff]">
                <p>1. Descarga el paquete instalador APK oficial.</p>
                <p>2. Inicia sesión con la misma cuenta registrada en la web.</p>
              </div>

              <div className="flex gap-3 pt-1">
                <a
                  href="/downloads/gymflow.apk"
                  download
                  className="flex-1 bg-[#CCFF00] hover:bg-[#b8e600] text-[#0D0221] font-black py-3 px-4 rounded-full text-xs uppercase tracking-wider text-center"
                >
                  Descargar gymflow.apk
                </a>
                <button
                  type="button"
                  onClick={() => setShowDownloadModal(false)}
                  className="py-3 px-5 rounded-full text-xs font-bold text-[#c4c9ac] hover:text-white border border-white/15"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}
      </Suspense>
    );
  }

  const renderViewContent = () => {
    if (currentRole === ROLES.SUPERADMIN) {
      switch (activeView) {
        case 'panel':
          return <AdminDashboardView />;
        case 'miembros':
          return <AdminMembersView />;
        case 'planes':
          return <AdminSubscriptionsView />;
        case 'pagos':
          return <AdminSalesView />;
        case 'accesos':
          return <StaffAccessView />;
        case 'terminales':
          return <AdminTerminalsView />;
        case 'calendario':
          return <AdminCalendarView />;
        case 'personal':
          return <AdminStaffAccessView />;
        case 'asistente':
          return <AdminGeminiView />;
        default:
          return <AdminDashboardView />;
      }
    }

    if (currentRole === ROLES.STAFF) {
      switch (activeView) {
        case 'accesos':
          return <StaffAccessView />;
        case 'miembros':
          return <AdminMembersView />;
        case 'caja':
          return <StaffPosView />;
        case 'calendario':
          return <AdminCalendarView />;
        default:
          return <StaffAccessView />;
      }
    }

    switch (activeView) {
      case 'pase':
        return <MemberPassView />;
      case 'reloj':
        return <MemberWorkoutTimerView />;
      case 'coach':
        return <MemberAiCoachView />;
      case 'progreso':
        return <MemberProgressView />;
      case 'perfil':
        return <UserAccountView />;
      default:
        return <MemberPassView />;
    }
  };

  return (
    <AppLayout
      showDownloadModal={showDownloadModal}
      onOpenDownloadModal={() => setShowDownloadModal(true)}
      onCloseDownloadModal={() => setShowDownloadModal(false)}
    >
      <Suspense fallback={<ViewSkeleton />}>{renderViewContent()}</Suspense>
    </AppLayout>
  );
}
