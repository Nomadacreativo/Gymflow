import React from 'react';
import { 
  KeyRound, 
  Shield, 
  UserCheck, 
  Lock, 
  Plus, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';

export default function AdminStaffAccessView() {
  const staffMembers = [
    { name: 'Lucía Fernández', role: 'Jefa de Recepción', email: 'lucia.f@gymflow.io', permissions: 'Control Accesos, Caja, Enrolamiento ZKTeco', badge: 'STAFF', rfid: 'TAG-882194' },
    { name: 'Mateo Rivas', role: 'Recepcionista Turno Tarde', email: 'mateo.r@gymflow.io', permissions: 'Control Accesos, Caja, Pulso Relé', badge: 'STAFF', rfid: 'TAG-119402' },
    { name: 'Elena Santos', role: 'Head Coach & Coordinadora', email: 'elena.s@gymflow.io', permissions: 'Google Calendar, Gestión Rutinas AI', badge: 'INSTRUCTOR', rfid: 'TAG-402914' },
    { name: 'Marcos Ortiz', role: 'Coach Sala Musculación', email: 'marcos.o@gymflow.io', permissions: 'Google Calendar, Asistencias', badge: 'INSTRUCTOR', rfid: 'TAG-559102' },
    { name: 'Administrador Principal', role: 'Propietario / Director General', email: 'admin@gymflow.io', permissions: 'Control Total RBAC, Finanzas, ZKTeco LAN', badge: 'ADMIN', rfid: 'MASTER-01' }
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-audiowide text-white">PERSONAL & CONTROL DE ACCESOS (RBAC)</h2>
          <p className="text-xs text-[#c4c9ac] mt-1">
            Matriz de privilegios, credenciales RFID de empleados y auditoría de accesos del equipo.
          </p>
        </div>

        <button className="px-4 py-2.5 rounded-xl bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] text-xs font-black flex items-center space-x-1.5 shadow-[0_0_12px_rgba(204,255,0,0.3)]">
          <Plus className="w-4 h-4" />
          <span>Añadir Empleado</span>
        </button>
      </div>

      {/* Matriz de Personal */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {staffMembers.map((staff, idx) => (
          <div key={idx} className="bg-[#180736] border border-white/10 rounded-2xl p-5 space-y-3 hover:border-white/20 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-base font-bold text-white">{staff.name}</h4>
                <p className="text-xs text-[#c4c9ac]">{staff.role} · {staff.email}</p>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase font-mono ${
                staff.badge === 'ADMIN' ? 'bg-[#CCFF00] text-[#0D0221]' :
                staff.badge === 'STAFF' ? 'bg-[#00E5FF] text-[#0D0221]' :
                'bg-purple-500/20 text-purple-300 border border-purple-500/30'
              }`}>
                {staff.badge}
              </span>
            </div>

            <div className="p-3 bg-[#0D0221]/50 rounded-xl border border-white/5 space-y-1.5 text-xs font-mono">
              <div className="flex justify-between text-[#c4c9ac]">
                <span>Permisos asignados:</span>
              </div>
              <div className="text-white text-[11px]">{staff.permissions}</div>
              <div className="flex justify-between pt-1 border-t border-white/5 text-[11px] text-[#c4c9ac]">
                <span>Tarjeta RFID ZKTeco:</span>
                <span className="text-[#CCFF00] font-bold">{staff.rfid}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
