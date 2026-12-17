export const ROLES = Object.freeze({
  SUPERADMIN: 'superadmin',
  STAFF: 'staff',
  MEMBER: 'member'
});

export function normalizeRole(rawRole) {
  if (rawRole === ROLES.SUPERADMIN || rawRole === ROLES.STAFF || rawRole === ROLES.MEMBER) {
    return rawRole;
  }
  return ROLES.MEMBER;
}

export const ROLES_CONFIG = {
  [ROLES.SUPERADMIN]: {
    id: ROLES.SUPERADMIN,
    name: 'Dirección General',
    shortLabel: 'SUPERADMIN',
    badge: 'Sede Completa',
    badgeColor: 'bg-[#CCFF00] text-[#0D0221]',
    layout: 'sidebar',
    description: 'Control total de finanzas, MRR real, socios, planes, terminales ZKTeco y asistente Gemini.',
    defaultView: 'panel',
    navItems: [
      { id: 'panel', label: 'Panel Financiero', category: 'Dirección' },
      { id: 'miembros', label: 'Socios', category: 'Operación' },
      { id: 'planes', label: 'Planes', category: 'Finanzas' },
      { id: 'pagos', label: 'Pagos & MRR', category: 'Finanzas' },
      { id: 'accesos', label: 'Accesos en Vivo', category: 'Operación', highlight: true },
      { id: 'terminales', label: 'Terminales ZKTeco', category: 'Hardware' },
      { id: 'calendario', label: 'Instructores & Agenda', category: 'Operación' },
      { id: 'personal', label: 'Personal', category: 'Seguridad' },
      { id: 'asistente', label: 'Asistente Gemini Admin', category: 'Inteligencia' }
    ]
  },
  [ROLES.STAFF]: {
    id: ROLES.STAFF,
    name: 'Operación y Recepción',
    shortLabel: 'STAFF',
    badge: 'Recepción',
    badgeColor: 'bg-[#00E5FF] text-[#0D0221]',
    layout: 'sidebar',
    description: 'Control de acceso en vivo, validador QR firmado, alta de socios, cobro en caja y relojes activos.',
    defaultView: 'accesos',
    navItems: [
      { id: 'accesos', label: 'Control de Acceso', category: 'Recepción', highlight: true },
      { id: 'miembros', label: 'Alta y Socios', category: 'Socios' },
      { id: 'caja', label: 'Cobro en Caja', category: 'Caja' },
      { id: 'calendario', label: 'Clases y Agenda', category: 'Clases' }
    ]
  },
  [ROLES.MEMBER]: {
    id: ROLES.MEMBER,
    name: 'App del Socio',
    shortLabel: 'SOCIO',
    badge: 'Miembro',
    badgeColor: 'bg-[#CCFF00] text-[#0D0221]',
    layout: 'bottom_nav',
    description: 'Pase QR dinámico, reloj de entrenamiento en vivo, entrenador IA y progreso personal.',
    defaultView: 'pase',
    navItems: [
      { id: 'pase', label: 'Pase QR', category: 'Acceso' },
      { id: 'reloj', label: 'Reloj', category: 'Entrenamiento' },
      { id: 'coach', label: 'Entrenador IA', category: 'IA' },
      { id: 'progreso', label: 'Progreso', category: 'Evolución' },
      { id: 'perfil', label: 'Membresía', category: 'Cuenta' }
    ]
  }
};
