import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ROLES, ROLES_CONFIG, normalizeRole } from './roleConstants';
import {
  LayoutDashboard,
  Users,
  Calendar,
  CreditCard,
  DollarSign,
  KeyRound,
  Cpu,
  Radio,
  ShoppingCart,
  QrCode,
  Timer,
  Sparkles,
  TrendingUp,
  User,
  Bot
} from 'lucide-react';
import { useAuth } from './AuthContext';
import { apiRequest } from '../services/apiClient';

export { ROLES, ROLES_CONFIG };

const ICON_MAP = {
  pase: QrCode,
  reloj: Timer,
  coach: Sparkles,
  progreso: TrendingUp,
  perfil: User,
  panel: LayoutDashboard,
  miembros: Users,
  planes: CreditCard,
  pagos: DollarSign,
  accesos: Radio,
  terminales: Cpu,
  calendario: Calendar,
  personal: KeyRound,
  asistente: Bot,
  caja: ShoppingCart
};

export const ROLES_CONFIG_WITH_ICONS = Object.fromEntries(
  Object.entries(ROLES_CONFIG).map(([roleKey, roleVal]) => [
    roleKey,
    {
      ...roleVal,
      navItems: roleVal.navItems.map((item) => ({
        ...item,
        icon: ICON_MAP[item.id] || User
      }))
    }
  ])
);

const RoleContext = createContext(null);

export function RoleProvider({ children }) {
  const { user, session } = useAuth();
  const currentRole = normalizeRole(user?.role);
  const roleConfig = ROLES_CONFIG_WITH_ICONS[currentRole];

  const [activeView, setActiveView] = useState(roleConfig.defaultView);
  const [gymConfig, setGymConfig] = useState({
    id: null,
    name: 'Sede Gymflow',
    maxCapacity: 220,
    activeOccupancy: 0
  });

  // Asegurar que la vista activa siempre pertenezca a las rutas permitidas del rol real
  useEffect(() => {
    const allowedIds = roleConfig.navItems.map((item) => item.id);
    if (!allowedIds.includes(activeView)) {
      setActiveView(roleConfig.defaultView);
    }
  }, [currentRole, roleConfig, activeView]);

  // Cargar capacidad máxima real de la sede desde gymflow_gyms (fuente única de verdad)
  const refreshGymConfig = useCallback(async () => {
    if (!session?.access_token) return;
    try {
      const res = await apiRequest('/api/gym/config');
      if (res?.gym) {
        setGymConfig({
          id: res.gym.id,
          name: res.gym.name || 'Sede Gymflow',
          maxCapacity: res.gym.max_capacity || 220,
          activeOccupancy: res.activeOccupancy || 0
        });
      }
    } catch {
      // Silencioso cuando el entorno aún no tiene sede o API local activa
    }
  }, [session?.access_token]);

  useEffect(() => {
    refreshGymConfig();
  }, [refreshGymConfig]);

  const navigateSafe = useCallback(
    (nextView) => {
      const allowedIds = roleConfig.navItems.map((item) => item.id);
      if (allowedIds.includes(nextView)) {
        setActiveView(nextView);
      }
    },
    [roleConfig]
  );

  return (
    <RoleContext.Provider
      value={{
        currentRole,
        activeView,
        setActiveView: navigateSafe,
        roleConfig,
        gymConfig,
        refreshGymConfig,
        isSuperadmin: currentRole === ROLES.SUPERADMIN,
        isStaff: currentRole === ROLES.STAFF,
        isMember: currentRole === ROLES.MEMBER
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRole debe utilizarse dentro de RoleProvider');
  }
  return context;
}
