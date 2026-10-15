export const ROLES = {
  ADMIN: 'ADMIN',
  STAFF: 'STAFF',
  MEMBER: 'MEMBER'
};

export const ROLES_CONFIG = {
  [ROLES.ADMIN]: {
    id: ROLES.ADMIN,
    name: 'Administrador (Dueño)',
    shortLabel: 'ADMIN',
    badge: 'Control Total',
    badgeColor: 'bg-[#CCFF00] text-[#0D0221]',
    description: 'Gestión financiera, MRR, aforo general, empleados, hardware ZKTeco y configuración del club.',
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
    description: 'Control de accesos en vivo, enrolamiento biométrico rápido, cobro en caja y pulso de torniquete.',
    defaultView: 'acceso',
    navItems: [
      { id: 'acceso', label: 'Control de Acceso en Vivo', category: 'Torniquetes', highlight: true },
      { id: 'enrolamiento', label: 'Enrolamiento Biométrico', category: 'Altas' },
      { id: 'caja', label: 'Cobro en Caja', category: 'Caja' },
      { id: 'rele', label: 'Pulso Relé Torniquete', category: 'Hardware', actionBtn: true },
      { id: 'miembros', label: 'Consulta de Miembros', category: 'Socios' },
      { id: 'calendar', label: 'Google Calendar (Clases)', category: 'Clases' },
    ]
  },
  [ROLES.MEMBER]: {
    id: ROLES.MEMBER,
    name: 'Socio (Atleta)',
    shortLabel: 'SOCIO',
    badge: 'Portal Personal',
    badgeColor: 'bg-white/10 text-[#CCFF00] border border-[#CCFF00]/40',
    description: 'Pase digital dinámico QR, reloj de series y descanso, coach de entrenamiento Gemini AI y progreso.',
    defaultView: 'pase',
    navItems: [
      { id: 'pase', label: 'Pase Digital QR' },
      { id: 'reloj', label: 'Reloj de Entrenamiento' },
      { id: 'coach', label: 'Gemini AI Coach' },
      { id: 'progreso', label: 'Mi Progreso' },
    ]
  }
};
