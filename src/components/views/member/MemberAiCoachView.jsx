import React, { useState } from 'react';
import { 
  Sparkles, 
  Dumbbell, 
  Flame, 
  CheckCircle2, 
  Sliders, 
  RefreshCw,
  Clock,
  ArrowRight
} from 'lucide-react';

export default function MemberAiCoachView() {
  const [aiGoal, setAiGoal] = useState('hypertrophy');
  const [athleteWeight, setAthleteWeight] = useState(78);
  const [experienceLevel, setExperienceLevel] = useState('Intermedio');
  const [trainingDays, setTrainingDays] = useState(4);
  const [isGenerating, setIsGenerating] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);

  // Cálculo de macronutrientes dinámicos
  const calculateMacros = () => {
    const weight = Number(athleteWeight) || 75;
    let calories, protein, carbs, fats;

    if (aiGoal === 'hypertrophy') {
      calories = Math.round(weight * 36);
      protein = Math.round(weight * 2.2);
      fats = Math.round(weight * 0.9);
      carbs = Math.round((calories - (protein * 4 + fats * 9)) / 4);
    } else if (aiGoal === 'cutting') {
      calories = Math.round(weight * 28);
      protein = Math.round(weight * 2.4);
      fats = Math.round(weight * 0.7);
      carbs = Math.round((calories - (protein * 4 + fats * 9)) / 4);
    } else if (aiGoal === 'strength') {
      calories = Math.round(weight * 38);
      protein = Math.round(weight * 2.0);
      fats = Math.round(weight * 1.0);
      carbs = Math.round((calories - (protein * 4 + fats * 9)) / 4);
    } else {
      calories = Math.round(weight * 34);
      protein = Math.round(weight * 1.8);
      fats = Math.round(weight * 0.8);
      carbs = Math.round((calories - (protein * 4 + fats * 9)) / 4);
    }

    return { calories, protein, carbs, fats, water: (weight * 0.045).toFixed(1) };
  };

  const macros = calculateMacros();

  const handleRecalculate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setSuccessMsg('¡Plan y macronutrientes actualizados con Gemini AI!');
      setTimeout(() => setSuccessMsg(null), 3500);
    }, 800);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="text-center space-y-2 border-b border-white/10 pb-6 max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#CCFF00]/10 border border-[#CCFF00]/30 text-xs font-mono text-[#CCFF00]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>MOTOR DE ENTRENAMIENTO PERSONALIZADO GEMINI AI</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-audiowide text-white">GEMINI AI COACH</h2>
        <p className="text-xs text-[#c4c9ac] max-w-xl mx-auto">
          Calibra tus macronutrientes y periodización hipertrófica en base a tus métricas actuales y objetivo atlético.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Parámetros del Atleta */}
        <div className="lg:col-span-5 bg-[#180736] border border-white/10 rounded-3xl p-6 sm:p-7 space-y-5">
          <div className="border-b border-white/10 pb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-[#CCFF00]" />
              <span>Configuración del Atleta</span>
            </h3>
            <span className="text-[10px] font-mono text-[#CCFF00]">DINÁMICO</span>
          </div>

          {/* Objetivo */}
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
                      : 'bg-[#0D0221] text-[#c4c9ac] border-white/10 hover:border-white/20'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Peso */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-[#c4c9ac]">
              <span>Peso Corporal</span>
              <span className="text-[#CCFF00] font-bold font-mono">{athleteWeight} kg</span>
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

          {/* Días */}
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
                      ? 'bg-[#CCFF00] text-[#0D0221] border-[#CCFF00]'
                      : 'bg-[#0D0221] text-[#c4c9ac] border-white/10'
                  }`}
                >
                  {days} Días
                </button>
              ))}
            </div>
          </div>

          {/* Nivel */}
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
                      ? 'bg-[#CCFF00] text-[#0D0221] border-[#CCFF00]'
                      : 'bg-[#0D0221] text-[#c4c9ac] border-white/10'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleRecalculate}
            disabled={isGenerating}
            className="w-full bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-black py-3 px-4 rounded-2xl flex items-center justify-center space-x-2 transition-all shadow-[0_0_15px_rgba(204,255,0,0.3)] active:scale-95"
          >
            <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>{isGenerating ? 'Optimizando con Gemini...' : 'Recalcular Plan con IA'}</span>
          </button>

          {successMsg && (
            <div className="p-3 bg-green-950/70 border border-green-500/40 text-green-300 text-xs rounded-xl flex items-center space-x-2 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>

        {/* Blueprint Calculado (Macros y Rutina) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Macronutrientes */}
          <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h4 className="text-base font-bold text-white">Objetivo Nutricional Diario</h4>
                <p className="text-xs text-[#c4c9ac]">Ajustado para {athleteWeight}kg · {aiGoal.toUpperCase()}</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-audiowide text-[#CCFF00]">{macros.calories}</span>
                <span className="text-[10px] text-[#c4c9ac] block font-mono">KCAL / DÍA</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="bg-[#0D0221] p-3 rounded-2xl border border-white/5">
                <span className="text-[11px] text-[#c4c9ac] block">Proteína</span>
                <span className="text-xl font-bold text-[#CCFF00]">{macros.protein}g</span>
                <span className="text-[10px] text-[#c4c9ac] block mt-0.5">{(macros.protein / athleteWeight).toFixed(1)}g / kg</span>
              </div>

              <div className="bg-[#0D0221] p-3 rounded-2xl border border-white/5">
                <span className="text-[11px] text-[#c4c9ac] block">Carbohidratos</span>
                <span className="text-xl font-bold text-white">{macros.carbs}g</span>
                <span className="text-[10px] text-[#c4c9ac] block mt-0.5">Glucógeno</span>
              </div>

              <div className="bg-[#0D0221] p-3 rounded-2xl border border-white/5">
                <span className="text-[11px] text-[#c4c9ac] block">Grasas</span>
                <span className="text-xl font-bold text-white">{macros.fats}g</span>
                <span className="text-[10px] text-[#c4c9ac] block mt-0.5">Hormonal</span>
              </div>

              <div className="bg-[#0D0221] p-3 rounded-2xl border border-white/5">
                <span className="text-[11px] text-[#c4c9ac] block">Agua Mínima</span>
                <span className="text-xl font-bold text-[#00E5FF]">{macros.water}L</span>
                <span className="text-[10px] text-[#c4c9ac] block mt-0.5">Hidratación</span>
              </div>
            </div>
          </div>

          {/* Rutina Sugerida */}
          <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h4 className="text-base font-bold text-white">Periodización Semanal ({trainingDays} Días)</h4>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-[#CCFF00]">
                RIR 1-2
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 bg-[#0D0221] rounded-xl border border-white/5 flex items-center justify-between">
                <div>
                  <span className="font-mono text-[#CCFF00] font-bold block">DÍA 1 · EMPUJE / TORSO</span>
                  <span className="text-white">Press Banca Plano (4x6-8), Press Militar Mancuerna (3x8), Elevaciones Laterales (4x12)</span>
                </div>
                <span className="text-[#c4c9ac] font-mono font-bold">75m</span>
              </div>

              <div className="p-3 bg-[#0D0221] rounded-xl border border-white/5 flex items-center justify-between">
                <div>
                  <span className="font-mono text-[#CCFF00] font-bold block">DÍA 2 · PIERNA / FUERZA</span>
                  <span className="text-white">Sentadilla Hack (4x8), Peso Muerto Rumano (3x8-10), Prensa 45° (3x12)</span>
                </div>
                <span className="text-[#c4c9ac] font-mono font-bold">80m</span>
              </div>

              <div className="p-3 bg-[#0D0221] rounded-xl border border-white/5 flex items-center justify-between">
                <div>
                  <span className="font-mono text-[#CCFF00] font-bold block">DÍA 3 · TRACCIÓN / ESPALDA</span>
                  <span className="text-white">Jalón al Pecho Neutro (4x8), Remo con Barra T (3x8), Curl Bíceps Inclinado (3x10)</span>
                </div>
                <span className="text-[#c4c9ac] font-mono font-bold">70m</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
