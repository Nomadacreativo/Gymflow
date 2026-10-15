import React from 'react';
import { 
  Dumbbell, 
  Award, 
  Calendar, 
  Users, 
  Star, 
  Plus,
  Clock 
} from 'lucide-react';

export default function AdminTrainersView() {
  const trainers = [
    { name: 'Elena Santos', specialty: 'Hipertrofia & Fuerza RIR', rating: '4.98', classesWeek: 12, clients: 24, hours: '32h / sem', status: 'En Turno' },
    { name: 'Marcos Ortiz', specialty: 'Spinning & Potencia Ciclismo', rating: '4.92', classesWeek: 15, clients: 18, hours: '28h / sem', status: 'En Turno' },
    { name: 'Alex Barreto', specialty: 'Cross Training & Calistenia', rating: '4.89', classesWeek: 10, clients: 20, hours: '25h / sem', status: 'Disponible' },
    { name: 'Sofía Valdés', specialty: 'Pilates Reformer & Biomecánica', rating: '4.95', classesWeek: 8, clients: 15, hours: '20h / sem', status: 'Disponible' },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-audiowide text-white">NÓMINA DE INSTRUCTORES & COACHES</h2>
          <p className="text-xs text-[#c4c9ac] mt-1">
            Supervisión del equipo técnico, especialidades, comisiones por clase y horas impartidas.
          </p>
        </div>

        <button className="px-4 py-2.5 rounded-xl bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] text-xs font-black flex items-center space-x-1.5 shadow-[0_0_12px_rgba(204,255,0,0.3)]">
          <Plus className="w-4 h-4" />
          <span>Fichar Instructor</span>
        </button>
      </div>

      {/* Grid de Instructores */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {trainers.map((t, idx) => (
          <div key={idx} className="bg-[#180736] border border-white/10 rounded-2xl p-5 space-y-4 hover:border-[#CCFF00]/40 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-base font-bold text-white flex items-center space-x-2">
                  <span>{t.name}</span>
                  <span className="flex items-center text-amber-400 text-xs font-mono">
                    <Star className="w-3 h-3 fill-amber-400 mr-0.5" />
                    {t.rating}
                  </span>
                </h4>
                <p className="text-xs text-[#00E5FF] font-medium">{t.specialty}</p>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                t.status === 'En Turno' ? 'bg-[#CCFF00] text-[#0D0221]' : 'bg-white/10 text-[#c4c9ac]'
              }`}>
                {t.status}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
              <div className="bg-[#0D0221]/50 p-2 rounded-xl border border-white/5">
                <span className="text-[10px] text-[#c4c9ac] block">Clases/Sem</span>
                <span className="font-bold text-white">{t.classesWeek}</span>
              </div>
              <div className="bg-[#0D0221]/50 p-2 rounded-xl border border-white/5">
                <span className="text-[10px] text-[#c4c9ac] block">Clientes Activos</span>
                <span className="font-bold text-[#CCFF00]">{t.clients}</span>
              </div>
              <div className="bg-[#0D0221]/50 p-2 rounded-xl border border-white/5">
                <span className="text-[10px] text-[#c4c9ac] block">Carga Horaria</span>
                <span className="font-bold text-white">{t.hours}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
