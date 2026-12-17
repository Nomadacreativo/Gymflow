import React from 'react';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useRole } from '../../../context/RoleContext';

export default function AdminStaffAccessView() {
  const { user } = useAuth();
  const { gymConfig } = useRole();

  return (
    <div className="space-y-6 animate-fadeIn max-w-3xl">
      <div className="border-b border-white/10 pb-5">
        <span className="text-[11px] font-mono uppercase text-[#00E5FF] tracking-wider">
          EXCLUSIVO SUPERADMIN · RBAC Y SEGURIDAD
        </span>
        <h2 className="text-2xl font-audiowide uppercase text-white mt-1">PERSONAL Y PERMISOS</h2>
        <p className="text-xs text-[#c4c9ac] mt-1">
          Los roles en Gymflow se validan estrictamente en el servidor desde{' '}
          <code className="font-mono text-white">auth.users.raw_app_meta_data</code> (RLS + JWT).
        </p>
      </div>

      <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2.5 text-sm font-bold text-white">
          <ShieldCheck className="w-5 h-5 text-[#CCFF00]" />
          <span>Matriz de Roles Autorizados ({gymConfig.name})</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-[#0D0221] border border-[#CCFF00]/30 rounded-2xl p-4 space-y-1.5">
            <span className="font-mono font-bold text-[#CCFF00] uppercase">superadmin</span>
            <p className="text-[#c4c9ac]">
              Acceso total a MRR real, socios, planes, pagos, terminales ZKTeco, personal y Gemini Admin.
            </p>
          </div>

          <div className="bg-[#0D0221] border border-[#00E5FF]/30 rounded-2xl p-4 space-y-1.5">
            <span className="font-mono font-bold text-[#00E5FF] uppercase">staff</span>
            <p className="text-[#c4c9ac]">
              Control de acceso en vivo, validador QR, alta de socios y cobro en caja. Sin MRR global ni secretos.
            </p>
          </div>

          <div className="bg-[#0D0221] border border-white/15 rounded-2xl p-4 space-y-1.5">
            <span className="font-mono font-bold text-white uppercase">member</span>
            <p className="text-[#c4c9ac]">
              Solo pase QR, reloj de entrenamiento, entrenador IA y su propio historial. Jamás ve otros socios.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#00E5FF]">
          <KeyRound className="w-4 h-4" />
          <span>Asignar Rol de Personal en Supabase SQL</span>
        </div>
        <pre className="bg-[#0D0221] border border-white/10 rounded-2xl p-4 text-[11px] font-mono text-[#eaddff] overflow-x-auto">
{`UPDATE auth.users
SET raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
  || jsonb_build_object(
       'role', 'staff',
       'gym_id', '${user?.gymId || 'UUID-DE-TU-SEDE'}'
     )
WHERE email = 'recepcion@tugimnasio.com';`}
        </pre>
      </div>
    </div>
  );
}
