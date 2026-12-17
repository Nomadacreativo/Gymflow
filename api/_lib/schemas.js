import { z } from 'zod';

export const ALLOWED_ROLES = Object.freeze(['superadmin', 'staff', 'member']);

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(120).optional().default(''),
  status: z.string().trim().max(32).optional().default('')
});

export const memberCreateSchema = z.object({
  full_name: z.string().trim().min(2, 'El nombre completo es obligatorio').max(120),
  email: z.string().trim().email('Correo electrónico inválido').max(160),
  phone: z.string().trim().max(30).optional().nullable(),
  plan_id: z.string().uuid('ID de plan inválido').optional().nullable(),
  status: z.enum(['activo', 'vencido', 'suspendido']).default('activo'),
  valid_until: z.string().datetime().optional().nullable(),
  biometric_uid: z.string().trim().max(64).optional().nullable()
});

export const memberSelfUpdateSchema = z.object({
  full_name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(30).optional().nullable(),
  height_cm: z.coerce.number().int().min(100).max(250).optional(),
  weight_kg: z.coerce.number().min(30).max(250).optional(),
  age: z.coerce.number().int().min(12).max(100).optional(),
  biological_sex: z.enum(['H', 'M']).optional(),
  fitness_goal: z.enum(['hypertrophy', 'cutting', 'strength', 'endurance']).optional(),
  training_days: z.coerce.number().int().min(1).max(7).optional(),
  experience_level: z.enum(['Principiante', 'Intermedio', 'Avanzado']).optional()
});

export const planCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300).optional().default(''),
  price_cents: z.coerce.number().int().min(0),
  currency: z.string().trim().length(3).default('USD'),
  billing_cycle: z.enum(['monthly', 'quarterly', 'annual', 'day_pass']).default('monthly'),
  features: z.array(z.string().trim().min(1).max(120)).default([])
});

export const paymentCreateSchema = z.object({
  member_id: z.string().uuid('Socio inválido'),
  plan_id: z.string().uuid().optional().nullable(),
  concept: z.string().trim().min(2).max(160),
  amount_cents: z.coerce.number().int().min(0),
  currency: z.string().trim().length(3).default('USD'),
  payment_method: z.enum(['tarjeta', 'efectivo', 'transferencia', 'domiciliacion']).default('tarjeta')
});

export const terminalCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  device_sn: z.string().trim().min(3).max(80),
  lan_ip: z.string().trim().max(45).optional().nullable(),
  protocol: z.string().trim().max(60).default('OSDP v2 / TCP 4370')
});

export const qrVerifySchema = z.object({
  token: z.string().trim().min(16, 'Token QR inválido'),
  terminal_name: z.string().trim().max(80).default('Torniquete Principal'),
  event_type: z.enum(['ENTRADA', 'SALIDA']).optional()
});

export const zktecoSingleEventSchema = z.object({
  external_event_id: z.string().trim().min(3).max(120).optional(),
  gym_id: z.string().uuid().optional(),
  device_sn: z.string().trim().min(2).max(80),
  biometric_uid: z.string().trim().min(1).max(80).optional(),
  member_id: z.string().uuid().optional(),
  event_type: z.enum(['ENTRADA', 'SALIDA']).optional(),
  method: z.enum(['QR', 'HUELLA', 'ROSTRO', 'MANUAL', 'ZKTECO']).default('ZKTECO'),
  event_timestamp: z.string().datetime({ offset: true }).optional()
});

export const zktecoWebhookSchema = z.union([
  zktecoSingleEventSchema,
  z.object({
    events: z.array(zktecoSingleEventSchema).min(1).max(500)
  }),
  z.array(zktecoSingleEventSchema).min(1).max(500)
]);

export const coachRequestSchema = z.object({
  weight: z.coerce.number().min(35).max(220),
  height: z.coerce.number().min(120).max(230),
  age: z.coerce.number().int().min(14).max(99),
  gender: z.enum(['H', 'M']),
  trainingDays: z.coerce.number().int().min(3).max(6),
  goal: z.enum(['hypertrophy', 'cutting', 'strength', 'endurance']),
  experienceLevel: z.enum(['Principiante', 'Intermedio', 'Avanzado']).default('Intermedio')
});
