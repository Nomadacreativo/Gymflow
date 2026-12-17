import React, { useState } from 'react';
import { Sparkles, Dumbbell, CheckCircle2, Sliders, Clock, AlertCircle } from 'lucide-react';
import { calculateMifflinStJeor, GOAL_LABELS } from '../../../services/nutritionCalculator';
import { apiRequest } from '../../../services/apiClient';

const BASE_ROUTINE_DAYS = [
  {
    dayNumber: 'DÍA 1',
    focus: 'EMPUJE / TORSO',
    exercises:
      'Press de Banca Plano (4x6-8), Press Militar con Mancuerna (3x8-10), Elevaciones Laterales (4x12-15), Fondos en Paralelas (3x10), Extensión de Tríceps en Cuerda (3x12)',
    duration: '75 min'
  },
  {
    dayNumber: 'DÍA 2',
    focus: 'PIERNA / FUERZA',
    exercises:
      'Sentadilla Hack Guiada (4x8), Peso Muerto Rumano (3x8-10), Prensa 45° Inclinada (3x12), Extensión de Cuádriceps (3x15), Gemelos de Pie (4x15)',
    duration: '80 min'
  },
  {
    dayNumber: 'DÍA 3',
    focus: 'TRACCIÓN / ESPALDA',
    exercises:
      'Jalón al Pecho Agarre Neutro (4x8), Remo con Barra T (3x8), Remo Unilateral con Mancuerna (3x10), Curl de Bíceps Inclinado (3x10), Face Pulls con Cuerda (3x15)',
    duration: '70 min'
  },
  {
    dayNumber: 'DÍA 4',
    focus: 'TORSO / HIPERTROFIA Y BRAZOS',
    exercises:
      'Press Inclinado con Mancuernas (4x8-10), Dominadas Lastradas (4x6-8), Aperturas en Polea (3x12), Curl Predicador Barra Z (3x10), Extensión en Polea Alta (3x12)',
    duration: '65 min'
  },
  {
    dayNumber: 'DÍA 5',
    focus: 'PIERNA / ISQUIOS Y CADERA',
    exercises:
      'Hip Thrust con Barra (4x8-10), Curl Femoral Tumbado (4x10-12), Zancadas Búlgaras (3x10), Abductores en Máquina (3x15), Elevación de Talones en Prensa (4x15)',
    duration: '70 min'
  },
  {
    dayNumber: 'DÍA 6',
    focus: 'CUERPO COMPLETO / ACONDICIONAMIENTO',
    exercises:
      'Peso Muerto Convencional (3x5), Press con Mancuernas (3x8), Fondos Lastrados (3x10), Dominadas Agarre Neutro (3x8), Plancha Abdominal Dinámica (4x60s)',
    duration: '60 min'
  }
];

export default function MemberAiCoachView() {
  const [aiGoal, setAiGoal] = useState('hypertrophy');
  const [athleteWeight, setAthleteWeight] = useState(78);
  const [athleteHeight, setAthleteHeight] = useState(175);
  const [athleteAge, setAthleteAge] = useState(28);
  const [athleteGender, setAthleteGender] = useState('H');
  const [trainingDays, setTrainingDays] = useState(4);
  const [experienceLevel, setExperienceLevel] = useState('Intermedio');

  const [isGenerating, setIsGenerating] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [modelUsed, setModelUsed] = useState(null);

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

  const [customRoutine, setCustomRoutine] = useState(null);

  const handleRecalculate = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const payload = {
      weight: athleteWeight,
      height: athleteHeight,
      age: athleteAge,
      gender: athleteGender,
      trainingDays,
      goal: aiGoal,
      experienceLevel
    };

    try {
      const res = await apiRequest('/api/gemini/coach', {
        method: 'POST',
        body: payload
      });

      if (res?.macros) {
        setPlanData(res.macros);
      } else {
        setPlanData(calculateMifflinStJeor(payload));
      }

      if (Array.isArray(res?.routine) && res.routine.length > 0) {
        setCustomRoutine(res.routine);
      } else {
        setCustomRoutine(null);
      }

      setModelUsed(res?.modelUsed || null);
      const kcal = res?.macros?.calories || calculateMifflinStJeor(payload).calories;
      setSuccessMsg(`Plan actualizado con Mifflin-St Jeor (${kcal} kcal/día).`);
      setTimeout(() => setSuccessMsg(null), 5000);
    } catch (err) {
      if (err.status === 429) {
        setErrorMsg(err.message);
      } else {
        // Fallback fisiológico local exacto si la API Gemini aún no está disponible
        const localCalc = calculateMifflinStJeor(payload);
        setPlanData(localCalc);
        setCustomRoutine(null);
        setSuccessMsg(`Cálculo fisiológico actualizado (${localCalc.calories} kcal · TMB ${localCalc.bmr} kcal).`);
        setTimeout(() => setSuccessMsg(null), 5000);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const routineDays =
    customRoutine && customRoutine.length > 0
      ? customRoutine
      : BASE_ROUTINE_DAYS.slice(0, Math.max(3, Math.min(trainingDays, 6)));

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="text-center space-y-2 border-b border-white/10 pb-5 max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#240E4B] border border-[#CCFF00]/30 text-xs font-mono text-[#CCFF00]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>ENTRENADOR IA · MIFFLIN-ST JEOR</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-audiowide uppercase text-white tracking-wide">
          ENTRENADOR PERSONAL IA
        </h2>
        <p className="text-xs text-[#c4c9ac] max-w-xl mx-auto leading-relaxed">
          Calcula tu gasto energético real con la ecuación de Mifflin-St Jeor y ajusta tu periodización semanal.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna Izquierda: Métricas del Atleta */}
        <div className="lg:col-span-5 bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-5 shadow-xl">
          <div className="border-b border-white/10 pb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-[#CCFF00]" />
              <span>Métricas del Atleta</span>
            </h3>
            {modelUsed && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#240E4B] text-[#00E5FF] border border-[#00E5FF]/30">
                {modelUsed}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#c4c9ac]">Objetivo Principal</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'hypertrophy', label: 'Hipertrofia Muscular' },
                { id: 'cutting', label: 'Definición y Grasa' },
                { id: 'strength', label: 'Fuerza y Potencia' },
                { id: 'endurance', label: 'Resistencia' }
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAiGoal(item.id)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold text-left border transition-all ${
                    aiGoal === item.id
                      ? 'bg-[#240E4B] text-[#CCFF00] border-[#CCFF00]'
                      : 'bg-[#240E4B]/60 text-[#c4c9ac] border-white/10 hover:border-white/25'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Peso Corporal */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-[#c4c9ac]">
              <span>Peso Corporal</span>
              <span className="text-[#CCFF00] font-bold font-mono tabular-nums text-sm">{athleteWeight} kg</span>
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

          {/* Fila en Grid de 3 Columnas Compactas */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#c4c9ac] block">Estatura</label>
              <div className="relative">
                <input
                  type="number"
                  min="120"
                  max="230"
                  value={athleteHeight}
                  onChange={(e) => setAthleteHeight(Number(e.target.value) || 0)}
                  className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-2.5 py-2 text-xs font-mono tabular-nums font-bold text-white focus:outline-none focus:border-[#CCFF00]"
                  placeholder="175"
                />
                <span className="absolute right-2 top-2 text-[10px] font-mono text-[#c4c9ac] pointer-events-none">
                  cm
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#c4c9ac] block">Edad</label>
              <div className="relative">
                <input
                  type="number"
                  min="14"
                  max="99"
                  value={athleteAge}
                  onChange={(e) => setAthleteAge(Number(e.target.value) || 0)}
                  className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-2.5 py-2 text-xs font-mono tabular-nums font-bold text-white focus:outline-none focus:border-[#CCFF00]"
                  placeholder="28"
                />
                <span className="absolute right-2 top-2 text-[10px] font-mono text-[#c4c9ac] pointer-events-none">
                  años
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#c4c9ac] block truncate">Sexo Biológico</label>
              <div className="grid grid-cols-2 gap-1 bg-[#240E4B] p-1 rounded-xl border border-white/10">
                <button
                  type="button"
                  onClick={() => setAthleteGender('H')}
                  className={`py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                    athleteGender === 'H'
                      ? 'bg-[#0D0221] text-[#CCFF00] border border-[#CCFF00]/60'
                      : 'text-[#c4c9ac] hover:text-white'
                  }`}
                  title="Hombre (Mifflin-St Jeor +5)"
                >
                  H
                </button>
                <button
                  type="button"
                  onClick={() => setAthleteGender('M')}
                  className={`py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                    athleteGender === 'M'
                      ? 'bg-[#0D0221] text-[#CCFF00] border border-[#CCFF00]/60'
                      : 'text-[#c4c9ac] hover:text-white'
                  }`}
                  title="Mujer (Mifflin-St Jeor -161)"
                >
                  M
                </button>
              </div>
            </div>
          </div>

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
                      ? 'bg-[#240E4B] text-[#CCFF00] border-[#CCFF00]'
                      : 'bg-[#240E4B]/60 text-[#c4c9ac] border-white/10 hover:border-white/25'
                  }`}
                >
                  {days} Días
                </button>
              ))}
            </div>
          </div>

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
                      ? 'bg-[#240E4B] text-[#CCFF00] border-[#CCFF00]'
                      : 'bg-[#240E4B]/60 text-[#c4c9ac] border-white/10 hover:border-white/25'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Único CTA primario sólido de la vista */}
          <button
            type="button"
            onClick={handleRecalculate}
            disabled={isGenerating}
            className="w-full bg-[#CCFF00] hover:bg-[#b8e600] text-[#0D0221] font-black py-3.5 px-4 rounded-2xl flex items-center justify-center space-x-2 transition-all active:scale-95 disabled:opacity-50 text-xs uppercase tracking-wider"
          >
            <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>{isGenerating ? 'Recalculando Plan...' : 'Recalcular Plan con IA'}</span>
          </button>

          {successMsg && (
            <div className="p-3 bg-[#00E676]/10 border border-[#00E676]/40 text-[#00E676] text-xs rounded-xl flex items-center space-x-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-[#FF1744]/10 border border-[#FF1744]/40 text-[#FF1744] text-xs rounded-xl flex items-center space-x-2 animate-fadeIn">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Columna Derecha: Nutrición + Rutina sin Overflow */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-4 gap-3">
              <div>
                <h4 className="text-base sm:text-lg font-bold text-white flex items-center gap-2 flex-wrap">
                  <span>Objetivo Nutricional Diario</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#240E4B] text-[#00E5FF] border border-[#00E5FF]/30 font-bold">
                    MIFFLIN-ST JEOR
                  </span>
                </h4>
                <p className="text-xs text-[#c4c9ac] mt-1">
                  Basado en {athleteWeight} kg · {athleteHeight} cm para{' '}
                  {GOAL_LABELS[aiGoal] || 'Hipertrofia Muscular'}
                </p>
              </div>
              <div className="sm:text-right">
                <span className="text-2xl sm:text-3xl font-mono tabular-nums font-black text-[#CCFF00]">
                  {planData.calories}
                </span>
                <span className="text-[10px] text-[#c4c9ac] block font-mono font-bold tracking-wider">
                  KCAL / DÍA
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] font-mono tabular-nums text-[#c4c9ac] bg-[#240E4B]/70 p-3 rounded-xl border border-white/5">
              <span>
                TMB: <strong className="text-white">{planData.bmr} kcal</strong>
              </span>
              <span>
                TDEE: <strong className="text-[#CCFF00]">{planData.tdee} kcal</strong>
              </span>
              <span>
                Actividad: <strong className="text-white">{planData.activityFactor}x</strong>
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center pt-1">
              <div className="bg-[#0D0221] p-3.5 rounded-2xl border border-white/5">
                <span className="text-[11px] text-[#c4c9ac] block font-medium">Proteína</span>
                <span className="text-xl font-bold text-[#CCFF00] font-mono tabular-nums">{planData.protein}g</span>
                <span className="text-[10px] text-[#c4c9ac] block mt-0.5 font-mono tabular-nums">
                  {athleteWeight > 0 ? (planData.protein / athleteWeight).toFixed(1) : '0.0'}g / kg
                </span>
              </div>

              <div className="bg-[#0D0221] p-3.5 rounded-2xl border border-white/5">
                <span className="text-[11px] text-[#c4c9ac] block font-medium">Carbohidratos</span>
                <span className="text-xl font-bold text-white font-mono tabular-nums">{planData.carbs}g</span>
                <span className="text-[10px] text-[#c4c9ac] block mt-0.5 font-mono">Energía</span>
              </div>

              <div className="bg-[#0D0221] p-3.5 rounded-2xl border border-white/5">
                <span className="text-[11px] text-[#c4c9ac] block font-medium">Grasas</span>
                <span className="text-xl font-bold text-white font-mono tabular-nums">{planData.fats}g</span>
                <span className="text-[10px] text-[#c4c9ac] block mt-0.5 font-mono">Hormonal</span>
              </div>

              <div className="bg-[#0D0221] p-3.5 rounded-2xl border border-white/5">
                <span className="text-[11px] text-[#c4c9ac] block font-medium">Agua Mínima</span>
                <span className="text-xl font-bold text-[#00E5FF] font-mono tabular-nums">{planData.water}L</span>
                <span className="text-[10px] text-[#c4c9ac] block mt-0.5 font-mono">Hidratación</span>
              </div>
            </div>
          </div>

          <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 gap-2">
              <div>
                <h4 className="text-base font-bold text-white flex items-center space-x-2">
                  <Dumbbell className="w-4 h-4 text-[#CCFF00]" />
                  <span>Periodización de Rutina Sugerida ({trainingDays} Días)</span>
                </h4>
                <p className="text-xs text-[#c4c9ac] mt-0.5">
                  Progresión de sobrecarga e intensidad autorregulada
                </p>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-[#240E4B] text-[#CCFF00] border border-[#CCFF00]/25 font-bold shrink-0">
                RIR 1-2
              </span>
            </div>

            {/* Tarjetas de día con CSS Grid 1fr auto y height: auto sin recortar texto */}
            <div className="space-y-3">
              {routineDays.map((routine, idx) => (
                <div
                  key={`${routine.dayNumber}-${idx}`}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr auto',
                    gap: '1rem',
                    alignItems: 'center',
                    padding: '1.25rem',
                    height: 'auto',
                    overflow: 'visible'
                  }}
                  className="bg-[#0D0221] rounded-2xl border border-white/10 hover:border-white/20 transition-all"
                >
                  <div className="space-y-1 min-w-0">
                    <span className="font-mono text-[#CCFF00] font-bold text-xs tracking-wider block">
                      {routine.dayNumber} · {routine.focus}
                    </span>
                    <p className="text-white text-xs leading-relaxed break-words">
                      {routine.exercises}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-[#240E4B] border border-white/10 text-xs font-mono tabular-nums font-bold text-[#CCFF00]">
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
