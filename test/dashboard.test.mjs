import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

describe('Pruebas del Dashboard de Gestión Gymflow', () => {
  test('Prueba 1: Cálculo de aforo y porcentajes de capacidad', () => {
    const maxCapacity = 220;
    const current = 142;
    const percentage = Math.round((current / maxCapacity) * 100);

    assert.equal(percentage, 65);
    assert.ok(current < maxCapacity);
    assert.equal(maxCapacity - current, 78);
  });

  test('Prueba 2: Distribución de salas de entrenamiento', () => {
    const zones = [
      { id: 'musculacion', current: 58, max: 80 },
      { id: 'cardio', current: 28, max: 60 },
      { id: 'cross', current: 34, max: 50 },
      { id: 'movilidad', current: 12, max: 20 },
      { id: 'wellness', current: 10, max: 25 },
    ];

    const totalZonal = zones.reduce((acc, z) => acc + z.current, 0);
    assert.equal(totalZonal, 142);

    zones.forEach(z => {
      assert.ok(z.current <= z.max, `Zona ${z.id} supera la capacidad máxima`);
      const pct = (z.current / z.max) * 100;
      assert.ok(pct >= 0 && pct <= 100);
    });
  });

  test('Prueba 3: Curva de afluencia horaria', () => {
    const hours = ['06:00', '08:00', '13:00', '18:00', '21:00'];
    assert.equal(hours.length, 5);
    assert.ok(hours.includes('18:00'));
  });
});
