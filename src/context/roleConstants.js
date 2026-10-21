export const ROLES = {
  USER: 'USER',
  ADMIN: 'ADMIN',
  STAFF: 'STAFF'
};

export const USER_NAV_ITEMS = [
  { id: 'pase', label: 'Pase Digital QR', category: 'Acceso' },
  { id: 'reloj', label: 'Cronómetro & Reloj', category: 'Entrenamiento' },
  { id: 'coach', label: 'Gemini AI Coach & Nutrición', category: 'Nutrición' },
  { id: 'progreso', label: 'Mi Progreso', category: 'Evolución' },
  { id: 'perfil', label: 'Datos del Usuario & Suscripción', category: 'Cuenta' },
];

export const ROLES_CONFIG = {
  [ROLES.USER]: {
    id: ROLES.USER,
    name: 'Perfil de usuario',
    shortLabel: 'Perfil de usuario',
    badge: 'Atleta Verificado',
    badgeColor: 'bg-[#CCFF00] text-[#0D0221]',
    description: 'Acceso completo a tu credencial QR viva, cronómetro, entrenador con IA, nutrición y progreso.',
    defaultView: 'pase',
    navItems: USER_NAV_ITEMS
  },
  [ROLES.ADMIN]: {
    id: ROLES.ADMIN,
    name: 'Administrador (Dueño)',
    shortLabel: 'ADMIN',
    badge: 'Dirección General',
    badgeColor: 'bg-[#CCFF00] text-[#0D0221]',
    description: 'Gestión financiera, aforo general, empleados y terminales ZKTeco en red local.',
    defaultView: 'panel',
    navItems: [
      { id: 'panel', label: 'Panel Principal', category: 'Gestión' },
      { id: 'miembros', label: 'Miembros', category: 'Operaciones' },
      { id: 'calendar', label: 'Google Calendar', category: 'Operaciones' },
      { id: 'suscripciones', label: 'Suscripciones', category: 'Finanzas' },
      { id: 'ventas', label: 'Ventas & Flujo', category: 'Finanzas' },
      { id: 'personal', label: 'Personal & Accesos', category: 'Seguridad' },
      { id: 'instructores', label: 'Instructores', category: 'Equipo' },
      { id: 'terminales', label: 'Terminales Edge (ZKTeco)', category: 'Hardware' },
    ]
  },
  [ROLES.STAFF]: {
    id: ROLES.STAFF,
    name: 'Staff (Recepción)',
    shortLabel: 'STAFF',
    badge: 'Recepción & Accesos',
    badgeColor: 'bg-[#00E5FF] text-[#0D0221]',
    description: 'Control de accesos en vivo, enrolamiento ZKTeco rápido, cobro en mostrador y pulso relé.',
    defaultView: 'acceso',
    navItems: [
      { id: 'acceso', label: 'Control de Acceso en Vivo', category: 'Torniquetes', highlight: true },
      { id: 'enrolamiento', label: 'Enrolamiento Biométrico', category: 'Altas' },
      { id: 'caja', label: 'Cobro en Caja', category: 'Caja' },
      { id: 'rele', label: 'Pulso Relé Torniquete', category: 'Hardware', actionBtn: true },
      { id: 'miembros', label: 'Consulta de Miembros', category: 'Socios' },
      { id: 'calendar', label: 'Google Calendar (Clases)', category: 'Clases' },
    ]
  }
};
