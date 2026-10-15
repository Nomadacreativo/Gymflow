import React from 'react';
import { useRole, ROLES } from '../../context/RoleContext';
import { ShieldCheck, UserCheck, User, Sparkles } from 'lucide-react';

export default function RoleSelector({ compact = false }) {
  const { currentRole, switchRole, allRoles } = useRole();

  const getRoleIcon = (roleId) => {
    switch (roleId) {
      case ROLES.ADMIN:
        return <ShieldCheck className="w-3.5 h-3.5 text-[#CCFF00]" />;
      case ROLES.STAFF:
        return <UserCheck className="w-3.5 h-3.5 text-[#00E5FF]" />;
      case ROLES.MEMBER:
        return <User className="w-3.5 h-3.5 text-[#eaddff]" />;
      default:
        return null;
    }
  };

  return (
    <div className="flex items-center space-x-1.5 bg-[#0D0221]/90 p-1 rounded-full border border-white/15 shadow-inner">
      <span className="hidden xl:inline-flex items-center space-x-1 text-[11px] font-mono text-[#c4c9ac] px-2">
        <span className="w-1.5 h-1.5 rounded-full bg-[#CCFF00] animate-pulse" />
        <span>MODO PRUEBA:</span>
      </span>

      {Object.values(allRoles).map((role) => {
        const isActive = currentRole === role.id;
        return (
          <button
            key={role.id}
            type="button"
            onClick={() => switchRole(role.id)}
            title={role.description}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center space-x-1.5 ${
              isActive
                ? 'bg-[#180736] text-white border border-[#CCFF00] shadow-[0_0_12px_rgba(204,255,0,0.3)]'
                : 'text-[#c4c9ac] hover:text-white hover:bg-white/5 border border-transparent'
            }`}
          >
            {getRoleIcon(role.id)}
            <span className="font-mono tracking-tight">{role.shortLabel}</span>
            {isActive && (
              <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-[#CCFF00]" />
            )}
          </button>
        );
      })}
    </div>
  );
}
