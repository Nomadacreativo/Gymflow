import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { calculateMifflinStJeor, GOAL_LABELS } from '../src/services/nutritionCalculator.js';

describe('Pruebas de Fisiología y Nutrición Mifflin-St Jeor en Gemini AI Coach', () => {
  test('Prueba 1: Cálculo exacto de TMB (BMR) para Hombre (78kg, 175cm, 28 años)', () => {
    // Hombres: (10 * 78) + (6.25 * 175) - (5 * 28) + 5 = 780 + 1093.75 - 140 + 5 = 1738.75 -> 1739
    const result = calculateMifflinStJeor({
      weight: 78,
      height: 175,
      age: 28,
      gender: 'H',
      trainingDays: 4,
      goal: 'hypertrophy'
    });

    assert.equal(result.bmr, 1739);
    assert.equal(result.activityFactor, 1.465);
    // TDEE = 1738.75 * 1.465 = 2547.268 -> 2547
    assert.equal(result.tdee, 2547);
    // Calorías con superávit hipertrófico (+12%): 2547 * 1.12 = 2853
    assert.equal(result.calories, 2853);
    // Proteína: 78 * 2.2 = 171.6 -> 172g
    assert.equal(result.protein, 172);
    // Grasas: 78 * 0.9 = 70.2 -> 70g
    assert.equal(result.fats, 70);
    // Agua: 78 * 0.045 = 3.51 -> '3.5'
    assert.equal(result.water, '3.5');
    assert.equal(result.goalLabel, 'Hipertrofia Muscular');
  });

  test('Prueba 2: Cálculo para Mujer (60kg, 165cm, 25 años)', () => {
    // Mujeres: (10 * 60) + (6.25 * 165) - (5 * 25) - 161 = 600 + 1031.25 - 125 - 161 = 1345.25 -> 1345
    const result = calculateMifflinStJeor({
      weight: 60,
      height: 165,
      age: 25,
      gender: 'M',
      trainingDays: 3,
      goal: 'cutting'
    });

    assert.equal(result.bmr, 1345);
    assert.equal(result.activityFactor, 1.375);
    assert.ok(result.calories < result.tdee, 'Definición debe tener déficit calórico');
    assert.equal(result.goalLabel, 'Definición & Pérdida de Grasa');
  });

  test('Prueba 3: Verificación de etiquetas en español y cero inglés', () => {
    assert.equal(GOAL_LABELS.hypertrophy, 'Hipertrofia Muscular');
    assert.equal(GOAL_LABELS.cutting, 'Definición & Pérdida de Grasa');
    assert.equal(GOAL_LABELS.strength, 'Fuerza & Potencia');
    assert.equal(GOAL_LABELS.endurance, 'Resistencia Cardiovascular');
  });
});
