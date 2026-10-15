import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Users, 
  MapPin, 
  Plus, 
  CheckCircle2, 
  RefreshCw,
  ExternalLink
} from 'lucide-react';

export default function AdminCalendarView() {
  const [syncStatus, setSyncStatus] = useState('Sincronizado con Google Calendar');
  const [isSyncing, setIsSyncing] = useState(false);

  const classesSchedule = [
    { id: 1, time: '07:00 - 08:00', name: 'Spinning Explosivo Matutino', room: 'Sala Ciclo 1', coach: 'Coach Marcos', enrolled: 18, capacity: 20, status: 'Completado' },
    { id: 2, time: '09:00 - 10:00', name: 'Pilates Reformer & Core', room: 'Estudio Movilidad', coach: 'Coach Sofía', enrolled: 12, capacity: 12, status: 'Completado' },
    { id: 3, time: '18:00 - 19:00', name: 'WOD Cross Hi-Intensity', room: 'Cross Box', coach: 'Coach Alex', enrolled: 15, capacity: 16, status: 'En curso' },
    { id: 4, time: '19:15 - 20:15', name: 'Fuerza RIR & Hipertrofia Aplicada', room: 'Sala Musculación', coach: 'Coach Elena', enrolled: 14, capacity: 18, status: 'Próxima' },
    { id: 5, time: '20:30 - 21:30', name: 'Kickboxing & Acondicionamiento', room: 'Ring & Tatami', coach: 'Coach David', enrolled: 10, capacity: 15, status: 'Próxima' },
  ];

  const handleManualSync = () => {
    setIsSyncing(true);
    setSyncStatus('Sincronizando eventos con Google Calendar API...');
    setTimeout(() => {
      setIsSyncing(false);
      setSyncStatus('Sincronizado con Google Calendar · Justo ahora');
    }, 800);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-xs font-mono text-[#00E5FF] mb-2">
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>INTEGRACIÓN GOOGLE WORKSPACE CALENDAR</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-audiowide text-white">CALENDARIO DE CLASES & ENTRENADORES</h2>
          <p className="text-xs text-[#c4c9ac] mt-1">
            Programación semanal de actividades grupales, sesiones con instructores y cupos en tiempo real.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 text-xs font-semibold flex items-center space-x-2 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#00E5FF] ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Sincronizando...' : 'Sincronizar Calendar'}</span>
          </button>
          
          <button className="px-4 py-2 rounded-xl bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] text-xs font-black flex items-center space-x-1.5 shadow-[0_0_12px_rgba(204,255,0,0.3)]">
            <Plus className="w-4 h-4" />
            <span>Nueva Clase</span>
          </button>
        </div>
      </div>

      {/* Sync Status Banner */}
      <div className="p-3 bg-[#180736] border border-white/10 rounded-2xl flex items-center justify-between text-xs text-[#c4c9ac]">
        <div className="flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-[#00E676]" />
          <span className="font-mono text-white">{syncStatus}</span>
        </div>
        <span className="text-[11px] text-[#00E5FF] font-mono">ID: calendar.google.com/gymflow-sede-central</span>
      </div>

      {/* Lista de Clases de la Jornada */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {classesSchedule.map((cls) => (
          <div key={cls.id} className="bg-[#180736] border border-white/10 rounded-2xl p-5 space-y-4 hover:border-[#CCFF00]/40 transition-colors">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[#CCFF00] font-bold flex items-center space-x-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{cls.time}</span>
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                cls.status === 'En curso' ? 'bg-[#CCFF00] text-[#0D0221] animate-pulse' :
                cls.status === 'Completado' ? 'bg-white/10 text-[#c4c9ac]' :
                'bg-cyan-500/10 text-[#00E5FF] border border-cyan-500/20'
              }`}>
                {cls.status}
              </span>
            </div>

            <div>
              <h4 className="text-base font-bold text-white">{cls.name}</h4>
              <p className="text-xs text-[#c4c9ac] flex items-center space-x-1 mt-1">
                <MapPin className="w-3.5 h-3.5 text-[#c4c9ac]" />
                <span>{cls.room} · {cls.coach}</span>
              </p>
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
              <span className="text-[#c4c9ac] flex items-center space-x-1 font-mono">
                <Users className="w-3.5 h-3.5 text-[#00E5FF]" />
                <span>Ocupación: {cls.enrolled}/{cls.capacity}</span>
              </span>
              <span className="font-mono text-[#00E676] font-bold">
                {cls.enrolled >= cls.capacity ? 'Completo' : `${cls.capacity - cls.enrolled} cupos`}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
