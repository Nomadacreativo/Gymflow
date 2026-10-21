import React, { createContext, useContext, useState, useEffect } from 'react';
import { ROLES, ROLES_CONFIG, USER_NAV_ITEMS } from './roleConstants';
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
  TrendingUp, 
  User, 
  ShieldCheck 
} from 'lucide-react';
import { useAuth } from './AuthContext';

export { ROLES, ROLES_CONFIG };

const ICON_MAP = {
  pase: QrCode,
  reloj: Timer,
  coach: Sparkles,
  progreso: TrendingUp,
  perfil: User,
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
};

// Adjuntar iconos a la configuración
export const ROLES_CONFIG_WITH_ICONS = Object.fromEntries(
  Object.entries(ROLES_CONFIG).map(([roleKey, roleVal]) => [
    roleKey,
    {
      ...roleVal,
      navItems: roleVal.navItems.map(item => ({
        ...item,
        icon: ICON_MAP[item.id] || User
      }))
    }
  ])
);

const RoleContext = createContext(null);

export function RoleProvider({ children }) {
  const { user } = useAuth();

  // Comprobar si el usuario actual es administrador autorizado
  const isAuthorizedAdmin = Boolean(
    user?.email && (
      user.email.toLowerCase() === 'inoxone.art@gmail.com' ||
      user.role === 'Administrador' ||
      user.email.toLowerCase().startsWith('admin@')
    )
  );

  // Por defecto, todos los usuarios están en el "Perfil de usuario" (USER)
  const [currentRole, setCurrentRole] = useState(ROLES.USER);
  const [activeView, setActiveView] = useState('pase');

  const [relayFeedback, setRelayFeedback] = useState(null);
  const [manualRelayActive, setManualRelayActive] = useState(false);

  // Si el usuario cambia o no es admin, forzar Rol USER
  useEffect(() => {
    if (!isAuthorizedAdmin && currentRole !== ROLES.USER) {
      setCurrentRole(ROLES.USER);
      setActiveView('pase');
    }
  }, [user, isAuthorizedAdmin, currentRole]);

  const switchRole = (newRole) => {
    // Solo permitir cambiar de rol a ADMIN o STAFF si es administrador autorizado
    if ((newRole === ROLES.ADMIN || newRole === ROLES.STAFF) && !isAuthorizedAdmin) {
      setCurrentRole(ROLES.USER);
      setActiveView('pase');
      return;
    }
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

  return (
    <RoleContext.Provider
      value={{
        currentRole,
        switchRole,
        activeView,
        setActiveView,
        roleConfig: ROLES_CONFIG_WITH_ICONS[currentRole] || ROLES_CONFIG_WITH_ICONS[ROLES.USER],
        allRoles: ROLES_CONFIG_WITH_ICONS,
        isAuthorizedAdmin,
        isUser: currentRole === ROLES.USER,
        isOwner: currentRole === ROLES.ADMIN,
        isStaff: currentRole === ROLES.STAFF,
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
