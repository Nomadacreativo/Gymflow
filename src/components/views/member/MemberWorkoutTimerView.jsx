import React, { useState, useEffect } from 'react';
import { Timer, Play, Pause, RotateCcw, Activity, Clock } from 'lucide-react';
import { apiRequest } from '../../../services/apiClient';

function formatElapsedHms(startedAt, nowMs) {
  if (!startedAt) return '00:00:00';
  const totalSec = Math.max(0, Math.floor((nowMs - new Date(startedAt).getTime()) / 1000));
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

function formatMmSs(secs) {
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function MemberWorkoutTimerView() {
  const [mode, setMode] = useState('rest'); // 'rest' | 'stopwatch'
  const [activeSession, setActiveSession] = useState({ isActive: false, startedAt: null });
  const [nowMs, setNowMs] = useState(Date.now());

  // Temporizador de descanso entre series
  const [restSeconds, setRestSeconds] = useState(90);
  const [restInitial, setRestInitial] = useState(90);
  const [isRestRunning, setIsRestRunning] = useState(false);
  const [seriesCompleted, setSeriesCompleted] = useState(0);

  // Cronómetro de sesión manual
  const [stopwatchTime, setStopwatchTime] = useState(0);
  const [isStopwatchRunning, setIsStopwatchRunning] = useState(false);

  // Consultar sesión real en curso desde /api/me (gymflow_access_logs ENTRADA/SALIDA)
  useEffect(() => {
    let mounted = true;
    async function loadSession() {
      try {
        const res = await apiRequest('/api/me');
        if (mounted && res?.activeSession) {
          setActiveSession(res.activeSession);
        }
      } catch {
        // Sin sesión activa o sin perfil vinculado aún
      }
    }
    loadSession();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const tick = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    let interval = null;
    if (isRestRunning && restSeconds > 0) {
      interval = setInterval(() => setRestSeconds((prev) => prev - 1), 1000);
    } else if (restSeconds === 0 && isRestRunning) {
      setIsRestRunning(false);
      setSeriesCompleted((s) => s + 1);
    }
    return () => clearInterval(interval);
  }, [isRestRunning, restSeconds]);

  useEffect(() => {
    let interval = null;
    if (isStopwatchRunning) {
      interval = setInterval(() => setStopwatchTime((prev) => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isStopwatchRunning]);

  const handleSelectPreset = (secs) => {
    setRestInitial(secs);
    setRestSeconds(secs);
    setIsRestRunning(true);
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-2xl mx-auto">
      <div className="text-center space-y-2 border-b border-white/10 pb-5">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#240E4B] border border-[#00E5FF]/30 text-xs font-mono text-[#00E5FF]">
          <Timer className="w-3.5 h-3.5" />
          <span>RELOJ EN VIVO Y DESCANSOS</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-audiowide uppercase text-white">RELOJ DE ENTRENAMIENTO</h2>
        <p className="text-xs text-[#c4c9ac] max-w-md mx-auto">
          Seguimiento real de tu permanencia desde el acceso en torniquete y control exacto de descansos entre series.
        </p>
      </div>

      {/* Reloj de Sesión Real vinculada al último ENTRADA sin SALIDA */}
      <div
        className={`rounded-3xl p-5 border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
          activeSession?.isActive
            ? 'bg-[#00E676]/10 border-[#00E676]/40'
            : 'bg-[#180736] border-white/10'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              activeSession?.isActive ? 'bg-[#00E676]/20 text-[#00E676]' : 'bg-[#240E4B] text-[#c4c9ac]'
            }`}
          >
            {activeSession?.isActive ? (
              <Activity className="w-5 h-5 animate-pulse" />
            ) : (
              <Clock className="w-5 h-5" />
            )}
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#c4c9ac] block">
              {activeSession?.isActive ? 'ENTRENANDO AHORA' : 'SIN ENTRADA ACTIVA HOY'}
            </span>
            <p className="text-xs text-white/90">
              {activeSession?.isActive
                ? `Ingreso registrado a las ${new Date(activeSession.startedAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`
                : 'Al validar tu pase QR o huella en recepción comenzará el conteo automático.'}
            </p>
          </div>
        </div>

        <div className="font-mono tabular-nums text-2xl sm:text-3xl font-black text-[#CCFF00] sm:text-right">
          {activeSession?.isActive ? formatElapsedHms(activeSession.startedAt, nowMs) : '00:00:00'}
        </div>
      </div>

      {/* Selector de Modo */}
      <div className="flex bg-[#180736] p-1.5 rounded-2xl border border-white/10 max-w-md mx-auto">
        <button
          type="button"
          onClick={() => setMode('rest')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            mode === 'rest'
              ? 'bg-[#240E4B] text-[#CCFF00] border border-[#CCFF00]/40'
              : 'text-[#c4c9ac] hover:text-white'
          }`}
        >
          Descanso entre Series
        </button>
        <button
          type="button"
          onClick={() => setMode('stopwatch')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            mode === 'stopwatch'
              ? 'bg-[#240E4B] text-[#CCFF00] border border-[#CCFF00]/40'
              : 'text-[#c4c9ac] hover:text-white'
          }`}
        >
          Cronómetro Libre
        </button>
      </div>

      {mode === 'rest' ? (
        <div className="bg-[#180736] border border-white/10 rounded-3xl p-7 text-center space-y-6">
          <div className="flex justify-between items-center text-xs font-mono text-[#c4c9ac]">
            <span>SERIES COMPLETADAS</span>
            <span className="text-[#CCFF00] font-bold tabular-nums">{seriesCompleted}</span>
          </div>

          <div className="py-3">
            <div
              className={`text-6xl sm:text-7xl font-mono tabular-nums font-black tracking-tight transition-colors ${
                restSeconds === 0 ? 'text-[#00E676]' : isRestRunning ? 'text-[#CCFF00]' : 'text-white'
              }`}
            >
              {formatMmSs(restSeconds)}
            </div>
            <div className="text-xs text-[#c4c9ac] font-mono mt-2 uppercase">
              {restSeconds === 0
                ? 'Descanso finalizado · Siguiente serie'
                : isRestRunning
                  ? 'Recuperando entre series'
                  : 'En pausa'}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[45, 60, 90, 120].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleSelectPreset(s)}
                className={`py-2.5 rounded-xl text-xs font-mono tabular-nums font-bold border transition-all ${
                  restInitial === s && isRestRunning
                    ? 'bg-[#240E4B] text-[#CCFF00] border-[#CCFF00]'
                    : 'bg-[#0D0221] text-[#c4c9ac] border-white/10 hover:text-white'
                }`}
              >
                {s}s
              </button>
            ))}
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => setIsRestRunning(!isRestRunning)}
              className="flex-1 py-3.5 px-4 rounded-2xl bg-[#CCFF00] hover:bg-[#b8e600] text-[#0D0221] font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 active:scale-95 transition-all"
            >
              {isRestRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isRestRunning ? 'Pausar Descanso' : 'Iniciar Descanso'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsRestRunning(false);
                setRestSeconds(restInitial);
              }}
              aria-label="Reiniciar descanso"
              className="px-5 py-3.5 rounded-2xl bg-transparent hover:bg-white/5 text-white font-bold text-xs border border-white/25 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-[#180736] border border-white/10 rounded-3xl p-7 text-center space-y-6">
          <div className="text-xs font-mono text-[#c4c9ac] uppercase">CRONÓMETRO MANUAL</div>

          <div className="py-3">
            <div className="text-6xl sm:text-7xl font-mono tabular-nums font-black text-white tracking-tight">
              {formatMmSs(stopwatchTime)}
            </div>
            <div className="text-xs text-[#00E5FF] font-mono mt-2 uppercase">
              {isStopwatchRunning ? 'Cronómetro activo' : 'Detenido'}
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => setIsStopwatchRunning(!isStopwatchRunning)}
              className="flex-1 py-3.5 px-4 rounded-2xl bg-[#CCFF00] hover:bg-[#b8e600] text-[#0D0221] font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 active:scale-95 transition-all"
            >
              {isStopwatchRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isStopwatchRunning ? 'Pausar' : 'Iniciar'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsStopwatchRunning(false);
                setStopwatchTime(0);
              }}
              aria-label="Reiniciar cronómetro"
              className="px-5 py-3.5 rounded-2xl bg-transparent hover:bg-white/5 text-white font-bold text-xs border border-white/25 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
