import React, { useState, useEffect } from 'react';
import { 
  Timer, 
  Play, 
  Pause, 
  RotateCcw, 
  Plus, 
  Minus, 
  Flame, 
  Volume2, 
  CheckCircle2,
  Bell
} from 'lucide-react';

export default function MemberWorkoutTimerView() {
  const [mode, setMode] = useState('rest'); // 'rest' | 'stopwatch' | 'hiit'
  
  // Temporizador de descanso entre series
  const [restSeconds, setRestSeconds] = useState(90);
  const [restInitial, setRestInitial] = useState(90);
  const [isRestRunning, setIsRestRunning] = useState(false);
  const [seriesCompleted, setSeriesCompleted] = useState(3);

  // Cronómetro
  const [stopwatchTime, setStopwatchTime] = useState(0);
  const [isStopwatchRunning, setIsStopwatchRunning] = useState(false);

  // Intervalos HIIT (Tabata / EMOM)
  const [hiitWork, setHiitWork] = useState(30);
  const [hiitRest, setHiitRest] = useState(15);
  const [hiitRounds, setHiitRounds] = useState(8);
  const [currentRound, setCurrentRound] = useState(1);
  const [isHiitWorking, setIsHiitWorking] = useState(true);
  const [hiitTimeLeft, setHiitTimeLeft] = useState(30);
  const [isHiitRunning, setIsHiitRunning] = useState(false);

  // Efecto de descanso
  useEffect(() => {
    let interval = null;
    if (isRestRunning && restSeconds > 0) {
      interval = setInterval(() => {
        setRestSeconds((prev) => prev - 1);
      }, 1000);
    } else if (restSeconds === 0 && isRestRunning) {
      setIsRestRunning(false);
      setSeriesCompleted(s => s + 1);
    }
    return () => clearInterval(interval);
  }, [isRestRunning, restSeconds]);

  // Efecto cronómetro
  useEffect(() => {
    let interval = null;
    if (isStopwatchRunning) {
      interval = setInterval(() => {
        setStopwatchTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isStopwatchRunning]);

  // Formato mm:ss
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const handleStartRest = (secs) => {
    setRestInitial(secs);
    setRestSeconds(secs);
    setIsRestRunning(true);
  };

  const resetRest = () => {
    setIsRestRunning(false);
    setRestSeconds(restInitial);
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-2 border-b border-white/10 pb-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-xs font-mono text-[#00E5FF]">
          <Timer className="w-3.5 h-3.5" />
          <span>HERRAMIENTAS PARA ATLETAS · KINETIC NOIR</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-audiowide text-white">RELOJ DE ENTRENAMIENTO</h2>
        <p className="text-xs text-[#c4c9ac] max-w-md mx-auto">
          Controla con precisión tus tiempos de descanso entre series hipertróficas, cronómetro de sesión e intervalos HIIT.
        </p>
      </div>

      {/* Selector de Modo */}
      <div className="flex bg-[#180736] p-1.5 rounded-2xl border border-white/10 max-w-md mx-auto">
        <button
          onClick={() => setMode('rest')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            mode === 'rest' ? 'bg-[#CCFF00] text-[#0D0221] shadow-[0_0_12px_rgba(204,255,0,0.3)]' : 'text-[#c4c9ac] hover:text-white'
          }`}
        >
          Descanso Entre Series
        </button>
        <button
          onClick={() => setMode('stopwatch')}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            mode === 'stopwatch' ? 'bg-[#CCFF00] text-[#0D0221] shadow-[0_0_12px_rgba(204,255,0,0.3)]' : 'text-[#c4c9ac] hover:text-white'
          }`}
        >
          Cronómetro
        </button>
      </div>

      {/* Modo 1: Descanso entre series */}
      {mode === 'rest' && (
        <div className="bg-[#180736] border border-white/10 rounded-3xl p-8 text-center space-y-6">
          <div className="flex justify-between items-center text-xs font-mono text-[#c4c9ac]">
            <span>SERIES COMPLETADAS HOY</span>
            <span className="text-[#CCFF00] font-bold text-sm">{seriesCompleted} Series</span>
          </div>

          {/* Gran Display del Reloj */}
          <div className="py-4">
            <div className={`text-6xl sm:text-7xl font-audiowide font-normal tracking-tight transition-colors ${
              restSeconds === 0 ? 'text-[#00E676] animate-bounce' : isRestRunning ? 'text-[#CCFF00]' : 'text-white'
            }`}>
              {formatTime(restSeconds)}
            </div>
            <div className="text-xs text-[#c4c9ac] font-mono mt-2">
              {restSeconds === 0 ? '¡TIEMPO! A POR LA SIGUIENTE SERIE' : isRestRunning ? 'RECUPERANDO FOSFÁGENOS' : 'PAUSADO'}
            </div>
          </div>

          {/* Presets Rápidos */}
          <div className="grid grid-cols-4 gap-2">
            {[45, 60, 90, 120].map((s) => (
              <button
                key={s}
                onClick={() => handleStartRest(s)}
                className={`py-2 rounded-xl text-xs font-mono font-bold border transition-all ${
                  restInitial === s && isRestRunning
                    ? 'bg-[#CCFF00] text-[#0D0221] border-[#CCFF00]'
                    : 'bg-[#0D0221] text-[#c4c9ac] border-white/10 hover:text-white hover:border-white/20'
                }`}
              >
                {s} seg
              </button>
            ))}
          </div>

          {/* Botones de Control */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setIsRestRunning(!isRestRunning)}
              className="flex-1 py-3.5 px-4 rounded-2xl bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(204,255,0,0.3)] active:scale-95 transition-all"
            >
              {isRestRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isRestRunning ? 'Pausar Reloj' : 'Iniciar Descanso'}</span>
            </button>

            <button
              onClick={resetRest}
              className="px-5 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 text-white font-bold text-xs border border-white/15 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modo 2: Cronómetro Simple */}
      {mode === 'stopwatch' && (
        <div className="bg-[#180736] border border-white/10 rounded-3xl p-8 text-center space-y-6">
          <div className="text-xs font-mono text-[#c4c9ac] uppercase">
            TIEMPO TRANSCURRIDO DE SESIÓN
          </div>

          <div className="py-4">
            <div className="text-6xl sm:text-7xl font-audiowide text-white tracking-tight">
              {formatTime(stopwatchTime)}
            </div>
            <div className="text-xs text-[#00E5FF] font-mono mt-2">
              {isStopwatchRunning ? 'ENTRENAMIENTO ACTIVO' : 'CRONÓMETRO DETENIDO'}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setIsStopwatchRunning(!isStopwatchRunning)}
              className="flex-1 py-3.5 px-4 rounded-2xl bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(204,255,0,0.3)] active:scale-95 transition-all"
            >
              {isStopwatchRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isStopwatchRunning ? 'Pausar' : 'Iniciar'}</span>
            </button>

            <button
              onClick={() => {
                setIsStopwatchRunning(false);
                setStopwatchTime(0);
              }}
              className="px-5 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 text-white font-bold text-xs border border-white/15 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
