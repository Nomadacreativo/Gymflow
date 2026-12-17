import React from 'react';
import { Calendar, Users } from 'lucide-react';
import { useRole } from '../../../context/RoleContext';

export default function AdminCalendarView() {
  const { gymConfig } = useRole();

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="text-[11px] font-mono uppercase text-[#00E5FF] tracking-wider">
            {gymConfig.name} · PROGRAMACIÓN DE CLASES
          </span>
          <h2 className="text-2xl font-audiowide uppercase text-white mt-1">INSTRUCTORES Y AGENDA</h2>
        </div>

        <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-transparent border border-white/20 text-xs font-mono text-[#c4c9ac]">
          <Users className="w-3.5 h-3.5 text-[#00E5FF]" />
          <span>Aforo Máximo: {gymConfig.maxCapacity}</span>
        </span>
      </div>

      <div className="bg-[#180736] border border-dashed border-white/15 rounded-3xl p-10 text-center space-y-3">
        <Calendar className="w-10 h-10 text-[#c4c9ac]/50 mx-auto" />
        <h3 className="text-base font-bold text-white">Sin clases programadas en esta sede</h3>
        <p className="text-xs text-[#c4c9ac] max-w-md mx-auto leading-relaxed">
          La tabla <code className="font-mono text-white">gymflow_classes</code> está lista en PostgreSQL con aislamiento
          por sede (<code className="font-mono text-white">gym_id</code>) y control de cupo en tiempo real.
        </p>
      </div>
    </div>
  );
}
