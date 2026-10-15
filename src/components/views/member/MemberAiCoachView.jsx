import React, { useState } from 'react';
import { 
  Sparkles, 
  Dumbbell, 
  Flame, 
  CheckCircle2, 
  Sliders, 
  RefreshCw,
  Clock,
  ArrowRight,
  Activity,
  Zap,
  Info
} from 'lucide-react';
import { calculateMifflinStJeor, GOAL_LABELS } from '../../../services/nutritionCalculator';

export default function MemberAiCoachView() {
  // Parámetros fisiológicos y configuración del atleta
  const [aiGoal, setAiGoal] = useState('hypertrophy');
  const [athleteWeight, setAthleteWeight] = useState(78);
  const [athleteHeight, setAthleteHeight] = useState(175);
  const [athleteAge, setAthleteAge] = useState(28);
  const [athleteGender, setAthleteGender] = useState('H'); // 'H' (Hombre) o 'M' (Mujer)
  const [trainingDays, setTrainingDays] = useState(4);
  const [experienceLevel, setExperienceLevel] = useState('Intermedio');

  const [isGenerating, setIsGenerating] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);

  // Estado del plan calculado (Inicializado con los parámetros por defecto)
  const [planData, setPlanData] = useState(() => 
    calculateMifflinStJeor({
      weight: 78,
      height: 175,
      age: 28,
      gender: 'H',
      trainingDays: 4,
      goal: 'hypertrophy'
    })
  );

  // Recálculo fisiológico con la ecuación de Mifflin-St Jeor real
  const handleRecalculate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const calculated = calculateMifflinStJeor({
        weight: athleteWeight,
        height: athleteHeight,
        age: athleteAge,
        gender: athleteGender,
        trainingDays: trainingDays,
        goal: aiGoal
      });
      setPlanData(calculated);
      setIsGenerating(false);
      setSuccessMsg(`¡Plan recalculado con Mifflin-St Jeor (${calculated.calories} kcal · TMB: ${calculated.bmr} kcal)!`);
      setTimeout(() => setSuccessMsg(null), 4000);
    }, 600);
  };

  // Base de rutinas con ejercicios completos sin desbordamiento
  const getRoutineDays = (days) => {
    const allDays = [
      {
        dayNumber: 'DÍA 1',
        focus: 'EMPUJE / TORSO',
        exercises: 'Press de Banca Plano (4x6-8), Press Militar con Mancuerna (3x8-10), Elevaciones Laterales (4x12-15), Fondos en Paralelas (3x10), Extensión de Tríceps en Cuerda (3x12)',
        duration: '75 min'
      },
      {
        dayNumber: 'DÍA 2',
        focus: 'PIERNA / FUERZA',
        exercises: 'Sentadilla Hack Guiada (4x8), Peso Muerto Rumano (3x8-10), Prensa 45° Inclinada (3x12), Extensión de Cuádriceps (3x15), Gemelos de Pie (4x15)',
        duration: '80 min'
      },
      {
        dayNumber: 'DÍA 3',
        focus: 'TRACCIÓN / ESPALDA',
        exercises: 'Jalón al Pecho Agarre Neutro (4x8), Remo con Barra T (3x8), Remo Unilateral con Mancuerna (3x10), Curl de Bíceps Inclinado (3x10), Face Pulls con Cuerda (3x15)',
        duration: '70 min'
      },
      {
        dayNumber: 'DÍA 4',
        focus: 'TORSO / HIPERTROFIA & BRAZOS',
        exercises: 'Press Inclinado con Mancuernas (4x8-10), Dominadas Lastradas (4x6-8), Aperturas en Polea (3x12), Curl Predicador Barra Z (3x10), Extensión Katana en Polea (3x12)',
        duration: '65 min'
      },
      {
        dayNumber: 'DÍA 5',
        focus: 'PIERNA / ISQUIOS & CADERA',
        exercises: 'Hip Thrust con Barra (4x8-10), Curl Femoral Tumbado (4x10-12), Zancadas Búlgaras (3x10), Abductores en Máquina (3x15), Elevación de Talones en Prensa (4x15)',
        duration: '70 min'
      },
      {
        dayNumber: 'DÍA 6',
        focus: 'FULL BODY / METCON ATLÉTICO',
        exercises: 'Peso Muerto Convencional (3x5), Clean & Press con Mancuernas (3x6), Fondos Lastrados (3x10), Dominadas Agarre Neutro (3x8), Plancha Abdominal Dinámica (4x60s)',
        duration: '60 min'
      }
    ];

    return allDays.slice(0, Math.max(3, Math.min(days, 6)));
  };

  const routineDays = getRoutineDays(trainingDays);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Encabezado del Módulo */}
      <div className="text-center space-y-2 border-b border-white/10 pb-6 max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#CCFF00]/10 border border-[#CCFF00]/30 text-xs font-mono text-[#CCFF00]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>MOTOR DE ENTRENAMIENTO PERSONALIZADO GEMINI AI</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-audiowide text-white tracking-wide">
          GEMINI AI COACH
        </h2>
        <p className="text-xs text-[#c4c9ac] max-w-xl mx-auto leading-relaxed">
          Calibra tus macronutrientes mediante la ecuación clínica de Mifflin-St Jeor y periodiza tus bloques hipertróficos según tus métricas fisiológicas reales.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Columna Izquierda: Parámetros del Atleta */}
        <div className="lg:col-span-5 bg-[#180736] border border-white/10 rounded-3xl p-6 sm:p-7 space-y-5 shadow-xl">
          <div className="border-b border-white/10 pb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-[#CCFF00]" />
              <span>Métricas del Atleta</span>
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#CCFF00]/10 text-[#CCFF00] border border-[#CCFF00]/20 font-bold">
              DINÁMICO
            </span>
          </div>

          {/* Objetivo Principal */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#c4c9ac]">Objetivo Principal</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'hypertrophy', label: 'Hipertrofia Muscular' },
                { id: 'cutting', label: 'Definición & Grasa' },
                { id: 'strength', label: 'Fuerza & Potencia' },
                { id: 'endurance', label: 'Resistencia' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAiGoal(item.id)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold text-left border transition-all ${
                    aiGoal === item.id
                      ? 'bg-[#CCFF00] text-[#0D0221] border-[#CCFF00] shadow-[0_0_12px_rgba(204,255,0,0.3)]'
                      : 'bg-[#240E4B] text-[#c4c9ac] border-white/10 hover:border-white/20'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Peso Corporal con Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-[#c4c9ac]">
              <span>Peso Corporal</span>
              <span className="text-[#CCFF00] font-bold font-mono text-sm">{athleteWeight} kg</span>
            </div>
            <input
              type="range"
              min="45"
              max="140"
              value={athleteWeight}
              onChange={(e) => setAthleteWeight(Number(e.target.value))}
              className="w-full accent-[#CCFF00] cursor-pointer"
            />
          </div>

          {/* Fila en Grid de 3 Columnas Compactas con inputs estilizados (--bg-surface-2) */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-1">
            {/* a) Estatura (cm) */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#c4c9ac] block">
                Estatura
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="120"
                  max="230"
                  value={athleteHeight}
                  onChange={(e) => setAthleteHeight(Number(e.target.value) || 0)}
                  className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-2.5 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-[#CCFF00] focus:ring-1 focus:ring-[#CCFF00] transition-colors"
                  placeholder="175"
                />
                <span className="absolute right-2 top-2 text-[10px] font-mono text-[#c4c9ac] pointer-events-none">
                  cm
                </span>
              </div>
            </div>

            {/* b) Edad (años) */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#c4c9ac] block">
                Edad
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="14"
                  max="99"
                  value={athleteAge}
                  onChange={(e) => setAthleteAge(Number(e.target.value) || 0)}
                  className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-2.5 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-[#CCFF00] focus:ring-1 focus:ring-[#CCFF00] transition-colors"
                  placeholder="28"
                />
                <span className="absolute right-2 top-2 text-[10px] font-mono text-[#c4c9ac] pointer-events-none">
                  años
                </span>
              </div>
            </div>

            {/* c) Sexo biológico (Selector H / M) */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#c4c9ac] block truncate">
                Sexo Biológico
              </label>
              <div className="grid grid-cols-2 gap-1 bg-[#240E4B] p-1 rounded-xl border border-white/10">
                <button
                  type="button"
                  onClick={() => setAthleteGender('H')}
                  className={`py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                    athleteGender === 'H'
                      ? 'bg-[#CCFF00] text-[#0D0221] shadow-sm'
                      : 'text-[#c4c9ac] hover:text-white'
                  }`}
                  title="Hombre (Ecuación Mifflin-St Jeor +5)"
                >
                  H
                </button>
                <button
                  type="button"
                  onClick={() => setAthleteGender('M')}
                  className={`py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                    athleteGender === 'M'
                      ? 'bg-[#CCFF00] text-[#0D0221] shadow-sm'
                      : 'text-[#c4c9ac] hover:text-white'
                  }`}
                  title="Mujer (Ecuación Mifflin-St Jeor -161)"
                >
                  M
                </button>
              </div>
            </div>
          </div>

          {/* Frecuencia Semanal */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#c4c9ac]">Frecuencia Semanal</label>
            <div className="flex gap-2">
              {[3, 4, 5, 6].map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setTrainingDays(days)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                    trainingDays === days
                      ? 'bg-[#CCFF00] text-[#0D0221] border-[#CCFF00] font-black'
                      : 'bg-[#240E4B] text-[#c4c9ac] border-white/10 hover:border-white/20'
                  }`}
                >
                  {days} Días
                </button>
              ))}
            </div>
          </div>

          {/* Nivel de Experiencia */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#c4c9ac]">Nivel de Experiencia</label>
            <div className="flex gap-2">
              {['Principiante', 'Intermedio', 'Avanzado'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setExperienceLevel(lvl)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                    experienceLevel === lvl
                      ? 'bg-[#CCFF00] text-[#0D0221] border-[#CCFF00] font-black'
                      : 'bg-[#240E4B] text-[#c4c9ac] border-white/10 hover:border-white/20'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Botón CTA Primario Sólido */}
          <button
            type="button"
            onClick={handleRecalculate}
            disabled={isGenerating}
            className="w-full bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-black py-3.5 px-4 rounded-2xl flex items-center justify-center space-x-2 transition-all shadow-[0_0_20px_rgba(204,255,0,0.35)] active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            <span className="tracking-wide">
              {isGenerating ? 'Recalculando con Mifflin-St Jeor...' : 'Recalcular Plan con IA'}
            </span>
          </button>

          {successMsg && (
            <div className="p-3 bg-green-950/70 border border-green-500/40 text-green-300 text-xs rounded-xl flex items-center space-x-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>

        {/* Columna Derecha: Blueprint Nutricional y Periodización */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Tarjeta: Objetivo Nutricional Diario con Ecuación Mifflin-St Jeor */}
          <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 sm:p-7 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-4 gap-3">
              <div>
                <h4 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
                  <span>Objetivo Nutricional Diario</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30 font-bold">
                    MIFFLIN-ST JEOR
                  </span>
                </h4>
                {/* Texto 100% en español según especificación exacta */}
                <p className="text-xs text-[#c4c9ac] mt-1">
                  Basado en {athleteWeight} kg · {athleteHeight} cm para {GOAL_LABELS[aiGoal] || 'Hipertrofia Muscular'}
                </p>
              </div>
              <div className="sm:text-right">
                <span className="text-2xl sm:text-3xl font-audiowide text-[#CCFF00]">
                  {planData.calories}
                </span>
                <span className="text-[10px] text-[#c4c9ac] block font-mono font-bold tracking-wider">
                  KCAL / DÍA
                </span>
              </div>
            </div>

            {/* Resumen Fisiológico (TMB y TDEE) */}
            <div className="flex items-center justify-between text-[11px] font-mono text-[#c4c9ac] bg-[#240E4B]/60 p-2.5 rounded-xl border border-white/5">
              <span>Tasa Metabólica Basal (TMB): <strong className="text-white">{planData.bmr} kcal</strong></span>
              <span>Gasto Total (TDEE): <strong className="text-[#CCFF00]">{planData.tdee} kcal</strong></span>
              <span>Factor Actividad: <strong className="text-white">{planData.activityFactor}x</strong></span>
            </div>

            {/* Desglose de Macronutrientes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center pt-1">
              <div className="bg-[#0D0221] p-3.5 rounded-2xl border border-white/5">
                <span className="text-[11px] text-[#c4c9ac] block font-medium">Proteína</span>
                <span className="text-xl font-bold text-[#CCFF00] font-mono">{planData.protein}g</span>
                <span className="text-[10px] text-[#c4c9ac] block mt-0.5 font-mono">
                  {(planData.protein / athleteWeight).toFixed(1)}g / kg
                </span>
              </div>

              <div className="bg-[#0D0221] p-3.5 rounded-2xl border border-white/5">
                <span className="text-[11px] text-[#c4c9ac] block font-medium">Carbohidratos</span>
                <span className="text-xl font-bold text-white font-mono">{planData.carbs}g</span>
                <span className="text-[10px] text-[#c4c9ac] block mt-0.5 font-mono">Glucógeno</span>
              </div>

              <div className="bg-[#0D0221] p-3.5 rounded-2xl border border-white/5">
                <span className="text-[11px] text-[#c4c9ac] block font-medium">Grasas</span>
                <span className="text-xl font-bold text-white font-mono">{planData.fats}g</span>
                <span className="text-[10px] text-[#c4c9ac] block mt-0.5 font-mono">Hormonal</span>
              </div>

              <div className="bg-[#0D0221] p-3.5 rounded-2xl border border-white/5">
                <span className="text-[11px] text-[#c4c9ac] block font-medium">Agua Mínima</span>
                <span className="text-xl font-bold text-[#00E5FF] font-mono">{planData.water}L</span>
                <span className="text-[10px] text-[#c4c9ac] block mt-0.5 font-mono">Hidratación</span>
              </div>
            </div>
          </div>

          {/* Tarjeta: Periodización de Rutina Sugerida */}
          <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 sm:p-7 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h4 className="text-base font-bold text-white flex items-center space-x-2">
                  <Dumbbell className="w-4 h-4 text-[#CCFF00]" />
                  <span>Periodización de Rutina Sugerida ({trainingDays} Días)</span>
                </h4>
                <p className="text-xs text-[#c4c9ac] mt-0.5">
                  Estructurada con progresión de sobrecarga e intensidad autorregulada
                </p>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-[#CCFF00]/10 text-[#CCFF00] border border-[#CCFF00]/20 font-bold">
                RIR 1-2
              </span>
            </div>

            {/* Listado de Días: Reestructurado con display: grid; grid-template-columns: 1fr auto; gap: 1rem; align-items: center; padding: 1.25rem; height: auto; overflow: visible */}
            <div className="space-y-3">
              {routineDays.map((routine) => (
                <div
                  key={routine.dayNumber}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr auto',
                    gap: '1rem',
                    alignItems: 'center',
                    padding: '1.25rem',
                    height: 'auto',
                    overflow: 'visible'
                  }}
                  className="bg-[#0D0221] rounded-2xl border border-white/10 transition-all hover:border-white/20 group"
                >
                  {/* Columna Izquierda (1fr): Título y ejercicios con envoltura completa sin desbordamiento */}
                  <div className="space-y-1 min-w-0">
                    <span className="font-mono text-[#CCFF00] font-bold text-xs tracking-wider block">
                      {routine.dayNumber} · {routine.focus}
                    </span>
                    <p className="text-white text-xs leading-relaxed break-words font-normal">
                      {routine.exercises}
                    </p>
                  </div>

                  {/* Columna Derecha (auto): Insignia de duración fija, sin colisión */}
                  <div className="text-right shrink-0">
                    <span className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-[#240E4B] border border-white/10 text-xs font-mono font-bold text-[#CCFF00] group-hover:border-[#CCFF00]/30 transition-colors">
                      <Clock className="w-3.5 h-3.5 text-[#CCFF00]" />
                      <span>{routine.duration}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
