/**
 * Servicio de Cálculo Fisiológico para Atletas en Gymflow
 * Implementa la Ecuación de Mifflin-St Jeor para Tasa Metabólica Basal (TMB / BMR)
 * y Gasto Energético Total Diario (TDEE) según nivel de actividad física.
 */

export const GOAL_LABELS = {
  hypertrophy: 'Hipertrofia Muscular',
  cutting: 'Definición & Pérdida de Grasa',
  strength: 'Fuerza & Potencia',
  endurance: 'Resistencia Cardiovascular'
};

export function calculateMifflinStJeor({ weight, height, age, gender, trainingDays, goal }) {
  const w = Number(weight) || 78;
  const h = Number(height) || 175;
  const a = Number(age) || 28;
  const g = gender === 'M' ? 'M' : 'H';
  const days = Number(trainingDays) || 4;
  const targetGoal = goal || 'hypertrophy';

  // 1. Ecuación de Mifflin-St Jeor para Tasa Metabólica Basal (TMB / BMR):
  // Hombres: TMB = (10 × peso_kg) + (6.25 × altura_cm) - (5 × edad_años) + 5
  // Mujeres: TMB = (10 × peso_kg) + (6.25 × altura_cm) - (5 × edad_años) - 161
  const bmr = g === 'H'
    ? (10 * w) + (6.25 * h) - (5 * a) + 5
    : (10 * w) + (6.25 * h) - (5 * a) - 161;

  // 2. Factor de Actividad Física (PAL) indexado a la frecuencia semanal de entrenamiento:
  const activityFactors = {
    3: 1.375, // Actividad moderada (3 sesiones/semana)
    4: 1.465, // Actividad moderada-alta (4 sesiones/semana)
    5: 1.550, // Actividad alta (5 sesiones/semana)
    6: 1.650  // Actividad muy alta / Atleta de competición (6 sesiones/semana)
  };

  const activityFactor = activityFactors[days] || 1.465;
  const tdee = bmr * activityFactor;

  // 3. Partición de macronutrientes y ajuste calórico según objetivo fisiológico
  let calories, protein, carbs, fats;

  if (targetGoal === 'hypertrophy') {
    // Hipertrofia: Superávit calórico controlado (+12%), 2.2g proteína/kg, 0.9g grasa/kg
    calories = Math.round(tdee * 1.12);
    protein = Math.round(w * 2.2);
    fats = Math.round(w * 0.9);
    carbs = Math.max(60, Math.round((calories - (protein * 4 + fats * 9)) / 4));
  } else if (targetGoal === 'cutting') {
    // Definición: Déficit calórico moderado (-20%), 2.4g proteína/kg (preservación masa magra), 0.7g grasa/kg
    calories = Math.round(tdee * 0.80);
    protein = Math.round(w * 2.4);
    fats = Math.round(w * 0.7);
    carbs = Math.max(50, Math.round((calories - (protein * 4 + fats * 9)) / 4));
  } else if (targetGoal === 'strength') {
    // Fuerza: Superávit ligero (+8%), 2.0g proteína/kg, 1.0g grasa/kg
    calories = Math.round(tdee * 1.08);
    protein = Math.round(w * 2.0);
    fats = Math.round(w * 1.0);
    carbs = Math.max(60, Math.round((calories - (protein * 4 + fats * 9)) / 4));
  } else {
    // Resistencia: Mantenimiento (+5%), 1.8g proteína/kg, 0.8g grasa/kg, alto glucógeno
    calories = Math.round(tdee * 1.05);
    protein = Math.round(w * 1.8);
    fats = Math.round(w * 0.8);
    carbs = Math.max(80, Math.round((calories - (protein * 4 + fats * 9)) / 4));
  }

  // Hidratación mínima recomendada: 45ml por kg de peso corporal
  const water = (w * 0.045).toFixed(1);

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    activityFactor,
    calories,
    protein,
    carbs,
    fats,
    water,
    goalLabel: GOAL_LABELS[targetGoal] || GOAL_LABELS.hypertrophy
  };
}
