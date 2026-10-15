import React, { createContext, useContext, useState, useEffect } from 'react';
import { ROLES, ROLES_CONFIG } from './roleConstants';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  CreditCard, 
  DollarSign, 
  KeyRound, 
  Dumbbell, 
  Cpu, 
  Radio, 
  UserPlus, 
  ShoppingCart, 
  Zap, 
  QrCode, 
  Timer, 
  Sparkles, 
  TrendingUp 
} from 'lucide-react';

export { ROLES, ROLES_CONFIG };

const ICON_MAP = {
  panel: LayoutDashboard,
  miembros: Users,
  calendar: Calendar,
  suscripciones: CreditCard,
  ventas: DollarSign,
  personal: KeyRound,
  instructores: Dumbbell,
  terminales: Cpu,
  acceso: Radio,
  enrolamiento: UserPlus,
  caja: ShoppingCart,
  rele: Zap,
  pase: QrCode,
  reloj: Timer,
  coach: Sparkles,
  progreso: TrendingUp,
};

// Adjuntar iconos a la configuración
export const ROLES_CONFIG_WITH_ICONS = Object.fromEntries(
  Object.entries(ROLES_CONFIG).map(([roleKey, roleVal]) => [
    roleKey,
    {
      ...roleVal,
      navItems: roleVal.navItems.map(item => ({
        ...item,
        icon: ICON_MAP[item.id] || LayoutDashboard
      }))
    }
  ])
);

const RoleContext = createContext(null);

export function RoleProvider({ children }) {
  const [currentRole, setCurrentRole] = useState(() => {
    try {
      const saved = localStorage.getItem('gymflow_demo_role');
      if (saved && ROLES_CONFIG_WITH_ICONS[saved]) {
        return saved;
      }
    } catch {
      // Ignorar fallo de almacenamiento
    }
    return ROLES.ADMIN;
  });

  const [activeView, setActiveView] = useState(() => {
    return ROLES_CONFIG_WITH_ICONS[currentRole]?.defaultView || 'panel';
  });

  const [relayFeedback, setRelayFeedback] = useState(null);
  const [manualRelayActive, setManualRelayActive] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('gymflow_demo_role', currentRole);
    } catch {
      // Ignorar fallo de almacenamiento
    }
  }, [currentRole]);

  const switchRole = (newRole) => {
    if (!ROLES_CONFIG_WITH_ICONS[newRole]) return;
    setCurrentRole(newRole);
    setActiveView(ROLES_CONFIG_WITH_ICONS[newRole].defaultView);
  };

  const triggerManualRelay = () => {
    setManualRelayActive(true);
    setRelayFeedback('¡Pulso de apertura enviado al torniquete ZKTeco SpeedGate! (4 segundos)');
    setTimeout(() => {
      setManualRelayActive(false);
      setTimeout(() => setRelayFeedback(null), 3000);
    }, 4000);
  };

  const isRole = (role) => currentRole === role;
  const isOwner = currentRole === ROLES.ADMIN;
  const isStaff = currentRole === ROLES.STAFF;
  const isMember = currentRole === ROLES.MEMBER;

  return (
    <RoleContext.Provider
      value={{
        currentRole,
        switchRole,
        activeView,
        setActiveView,
        roleConfig: ROLES_CONFIG_WITH_ICONS[currentRole],
        allRoles: ROLES_CONFIG_WITH_ICONS,
        isRole,
        isOwner,
        isStaff,
        isMember,
        triggerManualRelay,
        manualRelayActive,
        relayFeedback,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRole debe utilizarse dentro de un RoleProvider');
  }
  return context;
}
