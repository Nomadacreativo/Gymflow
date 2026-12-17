import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  issueSignedQrToken,
  verifySignedQrToken,
  verifyZktecoWebhook
} from '../api/_lib/hmac.js';
import {
  computeNextAccessEvent,
  resolveActiveWorkoutSession,
  formatElapsedClock
} from '../api/_lib/workoutClock.js';
import {
  zktecoWebhookSchema,
  coachRequestSchema,
  paginationQuerySchema,
  planCreateSchema,
  paymentCreateSchema
} from '../api/_lib/schemas.js';
import { checkRateLimit } from '../api/_lib/rateLimit.js';

describe('Pruebas de Seguridad API, HMAC, Reloj Real y Zod', () => {
  test('QR HMAC-SHA256 emite, verifica y rechaza tokens alterados o expirados', () => {
    const secretOverride = 'test-qr-secret-64-bytes-gymflow-2026';
    const issued = issueSignedQrToken({
      memberId: '11111111-1111-4111-8111-111111111111',
      gymId: '22222222-2222-4222-8222-222222222222',
      ttlSeconds: 60,
      secretOverride
    });

    const valid = verifySignedQrToken(issued.token, { secretOverride });
    assert.equal(valid.valid, true);
    assert.equal(valid.payload.memberId, '11111111-1111-4111-8111-111111111111');

    // Alterar la firma debe fallar
    const tampered = `${issued.token.slice(0, -2)}00`;
    const tamperedRes = verifySignedQrToken(tampered, { secretOverride });
    assert.equal(tamperedRes.valid, false);

    // Expiración estricta
    const expMs = new Date(issued.expiresAt).getTime();
    const expiredRes = verifySignedQrToken(issued.token, {
      secretOverride,
      nowMs: expMs + 2000
    });
    assert.equal(expiredRes.valid, false);
  });

  test('Webhook ZKTeco valida firma HMAC-SHA256 y bloquea replay antiguo', () => {
    const secretOverride = 'test-zkteco-secret-gymflow';
    const rawBody = JSON.stringify({ device_sn: 'ZK-01', biometric_uid: 'BIO-100' });
    const ts = Math.floor(Date.now() / 1000);
    const sig = crypto
      .createHmac('sha256', secretOverride)
      .update(`${ts}.${rawBody}`)
      .digest('hex');

    const ok = verifyZktecoWebhook({
      rawBody,
      signatureHeader: sig,
      timestampHeader: String(ts),
      secretOverride
    });
    assert.equal(ok.valid, true);

    const replay = verifyZktecoWebhook({
      rawBody,
      signatureHeader: sig,
      timestampHeader: String(ts - 600),
      secretOverride
    });
    assert.equal(replay.valid, false);
  });

  test('Reloj de entrenamiento alterna ENTRADA/SALIDA con duration_minutes y cierra al cambio de día', () => {
    const entry = computeNextAccessEvent(null, '2026-12-16T10:00:00.000Z');
    assert.equal(entry.event_type, 'ENTRADA');
    assert.equal(entry.duration_minutes, null);

    const exit = computeNextAccessEvent(entry, '2026-12-16T11:15:00.000Z');
    assert.equal(exit.event_type, 'SALIDA');
    assert.equal(exit.duration_minutes, 75);

    // Al día siguiente, una ENTRADA abierta del día anterior se considera cerrada
    const nextDay = computeNextAccessEvent(entry, '2026-12-17T08:00:00.000Z');
    assert.equal(nextDay.event_type, 'ENTRADA');

    const activeToday = resolveActiveWorkoutSession(
      [{ event_type: 'ENTRADA', status: 'PERMITIDO', event_timestamp: '2026-12-16T10:00:00.000Z' }],
      new Date('2026-12-16T10:45:30.000Z')
    );
    assert.equal(activeToday.isActive, true);
    assert.equal(formatElapsedClock(activeToday.startedAt, new Date('2026-12-16T10:45:30.000Z').getTime()), '00:45:30');
  });

  test('Esquemas Zod aceptan eventos ZKTeco individuales y lotes offline preservando timestamps', () => {
    const single = zktecoWebhookSchema.safeParse({
      device_sn: 'ZK-EDGE-01',
      biometric_uid: 'BIO-77',
      event_timestamp: '2026-12-16T09:30:00.000Z'
    });
    assert.equal(single.success, true);

    const batch = zktecoWebhookSchema.safeParse({
      events: [
        { device_sn: 'ZK-EDGE-01', biometric_uid: 'BIO-77', event_timestamp: '2026-12-16T09:30:00.000Z' },
        { device_sn: 'ZK-EDGE-01', biometric_uid: 'BIO-77', event_timestamp: '2026-12-16T10:40:00.000Z' }
      ]
    });
    assert.equal(batch.success, true);

    const coachOk = coachRequestSchema.safeParse({
      weight: 78,
      height: 175,
      age: 28,
      gender: 'H',
      trainingDays: 4,
      goal: 'hypertrophy'
    });
    assert.equal(coachOk.success, true);

    const pageOk = paginationQuerySchema.safeParse({ page: '2', limit: '25' });
    assert.equal(pageOk.success, true);
    assert.equal(pageOk.data.page, 2);
  });

  test('Esquemas de planes y pagos coinciden con restricciones CHECK de PostgreSQL', () => {
    const planOk = planCreateSchema.safeParse({
      name: 'Plan Black',
      price_cents: 59900,
      currency: 'MXN',
      billing_cycle: 'monthly',
      features: ['Acceso 24/7']
    });
    assert.equal(planOk.success, true);

    const paymentOk = paymentCreateSchema.safeParse({
      member_id: '11111111-1111-4111-8111-111111111111',
      plan_id: '22222222-2222-4222-8222-222222222222',
      concept: 'Membresía Mensual',
      amount_cents: 59900,
      currency: 'MXN',
      payment_method: 'domiciliacion'
    });
    assert.equal(paymentOk.success, true);
  });

  test('Rate limiter bloquea exceso de solicitudes por usuario', () => {
    const key = `test-user-${Date.now()}`;
    const r1 = checkRateLimit(key, { maxRequests: 2, windowMs: 60_000 });
    const r2 = checkRateLimit(key, { maxRequests: 2, windowMs: 60_000 });
    const r3 = checkRateLimit(key, { maxRequests: 2, windowMs: 60_000 });
    assert.equal(r1.allowed, true);
    assert.equal(r2.allowed, true);
    assert.equal(r3.allowed, false);
  });
});
