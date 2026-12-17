import React, { useState, useEffect } from 'react';
import { TrendingUp, Flame, Calendar, Clock, RefreshCw } from 'lucide-react';
import { apiRequest } from '../../../services/apiClient';

export default function MemberProgressView() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await apiRequest('/api/me');
        if (mounted) {
          setLogs(Array.isArray(res?.recentLogs) ? res.recentLogs : []);
        }
      } catch {
        if (mounted) setLogs([]);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const permittedEntries = logs.filter((l) => l.status === 'PERMITIDO' && l.event_type === 'ENTRADA');
  const completedExits = logs.filter((l) => l.status === 'PERMITIDO' && l.event_type === 'SALIDA' && typeof l.duration_minutes === 'number');
  const totalMinutes = completedExits.reduce((sum, l) => sum + (l.duration_minutes || 0), 0);
  const avgMinutes = completedExits.length > 0 ? Math.round(totalMinutes / completedExits.length) : 0;

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
      <div className="text-center space-y-2 border-b border-white/10 pb-5">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#240E4B] border border-[#00E5FF]/30 text-xs font-mono text-[#00E5FF]">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>CONSTANCIA Y REGISTRO REAL</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-audiowide uppercase text-white">MI PROGRESO</h2>
        <p className="text-xs text-[#c4c9ac] max-w-md mx-auto">
          Historial real de tus entradas, salidas y duración de sesiones registradas en tu sede.
        </p>
      </div>

      {/* Métricas reales calculadas desde gymflow_access_logs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#180736] border border-white/10 rounded-2xl p-5 text-center space-y-1">
          <div className="w-10 h-10 rounded-full bg-[#CCFF00]/10 text-[#CCFF00] flex items-center justify-center mx-auto mb-2">
            <Calendar className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-mono text-[#c4c9ac] uppercase">Entradas Registradas</span>
          <div className="text-3xl font-mono tabular-nums font-black text-[#CCFF00]">
            {permittedEntries.length}
          </div>
        </div>

        <div className="bg-[#180736] border border-white/10 rounded-2xl p-5 text-center space-y-1">
          <div className="w-10 h-10 rounded-full bg-[#00E5FF]/10 text-[#00E5FF] flex items-center justify-center mx-auto mb-2">
            <Clock className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-mono text-[#c4c9ac] uppercase">Promedio por Sesión</span>
          <div className="text-3xl font-mono tabular-nums font-black text-white">
            {avgMinutes} min
          </div>
        </div>

        <div className="bg-[#180736] border border-white/10 rounded-2xl p-5 text-center space-y-1">
          <div className="w-10 h-10 rounded-full bg-[#00E676]/10 text-[#00E676] flex items-center justify-center mx-auto mb-2">
            <Flame className="w-5 h-5" />
          </div>
          <span className="text-[11px] font-mono text-[#c4c9ac] uppercase">Tiempo Acumulado</span>
          <div className="text-3xl font-mono tabular-nums font-black text-[#00E676]">
            {totalMinutes} min
          </div>
        </div>
      </div>

      {/* Historial Real */}
      <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center space-x-2">
          <Clock className="w-4 h-4 text-[#00E5FF]" />
          <span>Historial de Asistencias Validadas</span>
        </h3>

        {loading ? (
          <div className="py-10 flex items-center justify-center text-xs text-[#c4c9ac] gap-2">
            <RefreshCw className="w-4 h-4 animate-spin text-[#CCFF00]" />
            <span>Cargando asistencias...</span>
          </div>
        ) : logs.length === 0 ? (
          <div className="bg-[#0D0221] border border-dashed border-white/15 rounded-2xl p-8 text-center space-y-2">
            <Calendar className="w-8 h-8 text-[#c4c9ac]/40 mx-auto" />
            <p className="text-sm font-bold text-white">Sin asistencias registradas todavía</p>
            <p className="text-xs text-[#c4c9ac] max-w-sm mx-auto">
              Cuando escanees tu pase QR o huella al entrar y salir del gimnasio, tus sesiones aparecerán aquí automáticamente.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {logs.map((item) => (
              <div
                key={item.id}
                className="bg-[#0D0221] p-3.5 rounded-xl border border-white/5 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{item.event_type}</span>
                    <span className="text-[10px] font-mono text-[#c4c9ac]">({item.terminal_name || 'Torniquete'})</span>
                  </div>
                  <div className="text-[11px] text-[#c4c9ac] font-mono tabular-nums">
                    {new Date(item.event_timestamp).toLocaleString('es-ES', {
                      dateStyle: 'medium',
                      timeStyle: 'short'
                    })}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  {typeof item.duration_minutes === 'number' ? (
                    <span className="font-mono tabular-nums text-[#00E676] font-bold">
                      {item.duration_minutes} min
                    </span>
                  ) : (
                    <span
                      className={`font-mono text-[10px] px-2 py-0.5 rounded-full border ${
                        item.status === 'PERMITIDO'
                          ? 'bg-[#00E676]/10 text-[#00E676] border-[#00E676]/30'
                          : 'bg-[#FF1744]/10 text-[#FF1744] border-[#FF1744]/30'
                      }`}
                    >
                      {item.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
