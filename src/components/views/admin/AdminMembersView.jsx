import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  UserPlus, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  MoreVertical, 
  ShieldCheck, 
  QrCode,
  Fingerprint
} from 'lucide-react';

export default function AdminMembersView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPlan, setFilterPlan] = useState('all');

  const membersList = [
    { id: 'MEM-001', name: 'Carlos Silva', email: 'socio@gymflow.io', plan: 'Plan Black Anual', status: 'Activo', lastAccess: 'Hoy 18:24', biometric: 'Enrolado ZK' },
    { id: 'MEM-002', name: 'Valeria Gómez', email: 'valeria.g@gmail.com', plan: 'Plan VIP Mensual', status: 'Activo', lastAccess: 'Hoy 17:10', biometric: 'Enrolado ZK' },
    { id: 'MEM-003', name: 'Rodrigo Mendoza', email: 'rodrigo.m@outlook.com', plan: 'Pase 10 Sesiones', status: 'Activo', lastAccess: 'Ayer 20:00', biometric: 'Facial OK' },
    { id: 'MEM-004', name: 'Camila Torres', email: 'camila.t@gymflow.io', plan: 'Plan Black Anual', status: 'Activo', lastAccess: 'Hoy 12:45', biometric: 'Enrolado ZK' },
    { id: 'MEM-005', name: 'Esteban Morales', email: 'esteban.m@hotmail.com', plan: 'Plan VIP Mensual', status: 'Vencido', lastAccess: 'Hace 4 días', biometric: 'Bloqueado' },
    { id: 'MEM-006', name: 'Andrea Navarro', email: 'andrea.n@gmail.com', plan: 'Plan Black Anual', status: 'Activo', lastAccess: 'Hoy 08:30', biometric: 'Enrolado ZK' },
    { id: 'MEM-007', name: 'Lucía Benítez', email: 'lucia.b@empresa.com', plan: 'Convenio Corporativo', status: 'Activo', lastAccess: 'Hoy 19:15', biometric: 'Enrolado ZK' },
  ];

  const filtered = membersList.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) || m.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchPlan = filterPlan === 'all' || m.plan.includes(filterPlan);
    return matchSearch && matchPlan;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-audiowide text-white">GESTIÓN INTEGRAL DE MIEMBROS</h2>
          <p className="text-xs text-[#c4c9ac] mt-1">
            Padrón oficial de 348 socios activos, control de membresías y estado biométrico en torniquetes.
          </p>
        </div>
        <button className="inline-flex items-center space-x-2 bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] px-4 py-2.5 rounded-xl font-black text-xs transition-all shadow-[0_0_12px_rgba(204,255,0,0.3)]">
          <UserPlus className="w-4 h-4" />
          <span>Registrar Nuevo Socio</span>
        </button>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#c4c9ac] absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Buscar por nombre, correo o código de socio..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#180736] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-[#c4c9ac] focus:border-[#CCFF00] focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'Black', 'VIP', 'Corporativo'].map((p) => (
            <button
              key={p}
              onClick={() => setFilterPlan(p)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                filterPlan === p 
                  ? 'bg-[#180736] text-[#CCFF00] border-[#CCFF00]' 
                  : 'bg-[#180736]/40 text-[#c4c9ac] border-white/10 hover:text-white'
              }`}
            >
              {p === 'all' ? 'Todos los Planes' : p}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla de Miembros */}
      <div className="bg-[#180736] border border-white/10 rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-[#0D0221]/50 text-[11px] font-mono uppercase text-[#c4c9ac]">
                <th className="py-3 px-4">Socio</th>
                <th className="py-3 px-4">Plan Actual</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4">Biometría ZKTeco</th>
                <th className="py-3 px-4">Último Ingreso</th>
                <th className="py-3 px-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {filtered.map((member) => (
                <tr key={member.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-white">{member.name}</div>
                    <div className="text-[11px] text-[#c4c9ac]">{member.email} · {member.id}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#CCFF00]">
                    {member.plan}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                      member.status === 'Activo' 
                        ? 'bg-green-500/10 text-green-400 border border-green-500/30' 
                        : 'bg-red-500/10 text-red-400 border border-red-500/30'
                    }`}>
                      {member.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-[#c4c9ac]">
                    <div className="flex items-center space-x-1.5">
                      <Fingerprint className={`w-3.5 h-3.5 ${member.biometric.includes('ZK') ? 'text-[#00E5FF]' : 'text-amber-400'}`} />
                      <span>{member.biometric}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#c4c9ac]">
                    {member.lastAccess}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white font-medium text-xs">
                      Detalles
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
