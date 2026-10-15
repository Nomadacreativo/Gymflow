import React from 'react';
import { 
  TrendingUp, 
  Flame, 
  Calendar, 
  Award, 
  Dumbbell, 
  CheckCircle2, 
  Clock 
} from 'lucide-react';

export default function MemberProgressView() {
  const attendanceHistory = [
    { date: 'Hoy, 15 Oct', time: '18:12', session: 'Torso & Hipertrofia', duration: '78 min', torniquete: 'SpeedGate #1' },
    { date: 'Lunes, 13 Oct', time: '18:30', session: 'Pierna & Cuádriceps', duration: '82 min', torniquete: 'SpeedGate #1' },
    { date: 'Sábado, 11 Oct', time: '10:15', session: 'WOD Cross Funcional', duration: '60 min', torniquete: 'SpeedGate #2' },
    { date: 'Jueves, 09 Oct', time: '19:00', session: 'Tracción & Brazos', duration: '70 min', torniquete: 'SpeedGate #1' },
    { date: 'Martes, 07 Oct', time: '18:45', session: 'Full Body & Core', duration: '65 min', torniquete: 'SpeedGate #1' },
  ];

  const personalRecords = [
    { exercise: 'Press de Banca Plano', weight: '110 kg', reps: '5 reps', date: 'Oct 2026' },
    { exercise: 'Sentadilla Trasera', weight: '145 kg', reps: '6 reps', date: 'Sep 2026' },
    { exercise: 'Peso Muerto Convencional', weight: '180 kg', reps: '3 reps', date: 'Oct 2026' },
    { exercise: 'Dominadas Lastradas', weight: '+25 kg', reps: '8 reps', date: 'Sep 2026' },
  ];

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-2 border-b border-white/10 pb-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-xs font-mono text-[#00E5FF]">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>EVOLUCIÓN FÍSICA & REGISTRO DE CONSTANCIA</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-audiowide text-white">MI PROGRESO</h2>
        <p className="text-xs text-[#c4c9ac] max-w-md mx-auto">
          Monitorea tus marcas personales (PRs), rachas de entrenamiento ininterrumpidas y asistencias al gimnasio.
        </p>
      </div>

      {/* Racha y Métricas Clave */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#180736] border border-white/10 rounded-2xl p-5 space-y-1 text-center">
          <div className="w-10 h-10 rounded-full bg-amber-400/10 text-amber-400 flex items-center justify-center mx-auto mb-2">
            <Flame className="w-5 h-5 fill-amber-400" />
          </div>
          <span className="text-[11px] font-mono text-[#c4c9ac] uppercase">Racha de Frecuencia</span>
          <div className="text-3xl font-audiowide text-amber-400">18 Días</div>
          <span className="text-[10px] text-[#00E676] font-mono block">¡Tu mejor racha este año!</span>
        </div>

        <div className="bg-[#180736] border border-white/10 rounded-2xl p-5 space-y-1 text-center">
          <div className="w-10 h-10 rounded-full bg-[#CCFF00]/10 text-[#CCFF00] flex items-center justify-center mx-auto mb-2">
            <Calendar className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-mono text-[#c4c9ac] uppercase">Asistencias Este Mes</span>
          <div className="text-3xl font-audiowide text-[#CCFF00]">12 Sesiones</div>
          <span className="text-[10px] text-[#c4c9ac] font-mono block">Meta mensual: 16 sesiones</span>
        </div>

        <div className="bg-[#180736] border border-white/10 rounded-2xl p-5 space-y-1 text-center">
          <div className="w-10 h-10 rounded-full bg-[#00E5FF]/10 text-[#00E5FF] flex items-center justify-center mx-auto mb-2">
            <Award className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-mono text-[#c4c9ac] uppercase">Nivel de Constancia</span>
          <div className="text-3xl font-audiowide text-white">Élite</div>
          <span className="text-[10px] text-[#00E5FF] font-mono block">Top 5% de la comunidad</span>
        </div>
      </div>

      {/* Récords Personales (PRs) */}
      <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center space-x-2">
          <Dumbbell className="w-4 h-4 text-[#CCFF00]" />
          <span>Mejores Marcas Personales (PRs)</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {personalRecords.map((pr, idx) => (
            <div key={idx} className="bg-[#0D0221] p-3.5 rounded-2xl border border-white/5 space-y-1">
              <span className="text-[10px] text-[#c4c9ac] block line-clamp-1">{pr.exercise}</span>
              <div className="text-lg font-audiowide text-[#CCFF00]">{pr.weight}</div>
              <div className="text-[10px] text-[#c4c9ac] font-mono flex justify-between">
                <span>{pr.reps}</span>
                <span>{pr.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Historial de Asistencias Validadas */}
      <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center space-x-2">
          <Clock className="w-4 h-4 text-[#00E5FF]" />
          <span>Historial de Asistencias a Instalaciones</span>
        </h3>

        <div className="space-y-2">
          {attendanceHistory.map((item, idx) => (
            <div key={idx} className="bg-[#0D0221] p-3 rounded-xl border border-white/5 flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-white">{item.session}</span>
                <div className="text-[11px] text-[#c4c9ac] font-mono">{item.date} · {item.time} ({item.torniquete})</div>
              </div>
              <span className="font-mono text-[#00E676] font-semibold">{item.duration}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
