import express from 'express';
import {
  getSupabaseAdmin,
  isServerSupabaseConfigured,
  requireAuth,
  requireRole
} from './_lib/supabaseAdmin.js';
import {
  issueSignedQrToken,
  verifySignedQrToken,
  verifyZktecoWebhook
} from './_lib/hmac.js';
import {
  paginationQuerySchema,
  memberCreateSchema,
  memberSelfUpdateSchema,
  planCreateSchema,
  paymentCreateSchema,
  terminalCreateSchema,
  qrVerifySchema,
  zktecoWebhookSchema,
  coachRequestSchema
} from './_lib/schemas.js';
import {
  resolveActiveWorkoutSession,
  computeNextAccessEvent
} from './_lib/workoutClock.js';
import { checkRateLimit } from './_lib/rateLimit.js';
import { calculateMifflinStJeor } from '../src/services/nutritionCalculator.js';

const app = express();

// Preservar cuerpo crudo para verificación HMAC del webhook ZKTeco
app.use(
  express.json({
    limit: '1mb',
    verify: (req, _res, buf) => {
      req.rawBody = buf.toString('utf8');
    }
  })
);

function sendValidationError(res, zodError) {
  return res.status(400).json({
    error: 'Datos de entrada inválidos.',
    details: zodError.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message
    }))
  });
}

function requireGymId(req, res) {
  if (!req.auth?.gymId) {
    res.status(403).json({
      error: 'Tu cuenta aún no tiene una sede asignada (app_metadata.gym_id).'
    });
    return null;
  }
  return req.auth.gymId;
}

async function callGeminiText(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  if (!apiKey) {
    return { text: null, model, configured: false };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json'
      }
    })
  });

  if (!response.ok) {
    throw new Error(`Gemini respondió con estado ${response.status}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
  return { text, model, configured: true };
}

function parseGeminiJson(rawText) {
  if (!rawText || typeof rawText !== 'string') return null;
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

// ============================================================================
// Salud del servicio
// ============================================================================
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    supabaseConfigured: isServerSupabaseConfigured(),
    hmacConfigured: Boolean(process.env.QR_SIGNING_SECRET && process.env.ZKTECO_WEBHOOK_SECRET),
    geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    timestamp: new Date().toISOString()
  });
});

// ============================================================================
// Configuración única de sede (capacidad máxima real desde gymflow_gyms)
// ============================================================================
app.get('/api/gym/config', requireAuth, async (req, res) => {
  const gymId = requireGymId(req, res);
  if (!gymId) return;

  const supabase = getSupabaseAdmin();
  const [{ data: gym, error: gymErr }, { data: recentLogs }] = await Promise.all([
    supabase
      .from('gymflow_gyms')
      .select('id, name, slug, max_capacity, timezone')
      .eq('id', gymId)
      .maybeSingle(),
    supabase
      .from('gymflow_access_logs')
      .select('member_id, event_type, status, event_timestamp')
      .eq('gym_id', gymId)
      .gte('event_timestamp', new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString())
      .order('event_timestamp', { ascending: false })
  ]);

  if (gymErr) {
    return res.status(500).json({ error: 'No se pudo cargar la configuración de la sede.' });
  }

  // Calcular aforo real activo hoy (socios cuya última marca hoy es ENTRADA permitida)
  const latestByMember = new Map();
  for (const row of recentLogs || []) {
    if (!row.member_id || row.status !== 'PERMITIDO') continue;
    if (!latestByMember.has(row.member_id)) {
      latestByMember.set(row.member_id, row.event_type);
    }
  }
  const activeOccupancy = Array.from(latestByMember.values()).filter((t) => t === 'ENTRADA').length;

  return res.json({
    gym: gym || { id: gymId, name: 'Sede Gymflow', max_capacity: 220, timezone: 'America/Mexico_City' },
    activeOccupancy
  });
});

// ============================================================================
// Perfil propio del usuario (member / staff / superadmin)
// ============================================================================
app.get('/api/me', requireAuth, async (req, res) => {
  const supabase = getSupabaseAdmin();
  const { userId, role, gymId, email } = req.auth;

  const { data: member } = await supabase
    .from('gymflow_members')
    .select('*, plan:gymflow_plans(id, name, price_cents, currency, billing_cycle, features)')
    .eq('user_id', userId)
    .maybeSingle();

  let activeSession = { isActive: false, startedAt: null };
  let recentLogs = [];

  if (member?.id) {
    const { data: logs } = await supabase
      .from('gymflow_access_logs')
      .select('id, event_type, status, method, terminal_name, duration_minutes, event_timestamp')
      .eq('member_id', member.id)
      .order('event_timestamp', { ascending: false })
      .limit(20);

    recentLogs = logs || [];
    activeSession = resolveActiveWorkoutSession(recentLogs);
  }

  return res.json({
    role,
    gymId,
    email,
    member: member || null,
    activeSession,
    recentLogs
  });
});

app.patch('/api/me', requireAuth, async (req, res) => {
  const parsed = memberSelfUpdateSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('gymflow_members')
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq('user_id', req.auth.userId)
    .select('*')
    .maybeSingle();

  if (error) {
    return res.status(500).json({ error: 'No se pudo actualizar tu perfil.' });
  }
  if (!data) {
    return res.status(404).json({ error: 'Aún no tienes un expediente de socio vinculado.' });
  }

  return res.json({ member: data });
});

// ============================================================================
// Dashboard Financiero (EXCLUSIVO superadmin) — Cero datos simulados
// ============================================================================
app.get('/api/dashboard/metrics', requireAuth, requireRole(['superadmin']), async (req, res) => {
  const gymId = requireGymId(req, res);
  if (!gymId) return;

  const supabase = getSupabaseAdmin();
  const startOfMonth = new Date();
  startOfMonth.setUTCDate(1);
  startOfMonth.setUTCHours(0, 0, 0, 0);

  const [
    { data: gym },
    { count: totalMembers },
    { count: activeMembers },
    { data: payments },
    { data: terminals },
    { data: todayLogs }
  ] = await Promise.all([
    supabase.from('gymflow_gyms').select('id, name, max_capacity').eq('id', gymId).maybeSingle(),
    supabase.from('gymflow_members').select('id', { count: 'exact', head: true }).eq('gym_id', gymId),
    supabase.from('gymflow_members').select('id', { count: 'exact', head: true }).eq('gym_id', gymId).eq('status', 'activo'),
    supabase
      .from('gymflow_payments')
      .select('amount_cents, status, paid_at')
      .eq('gym_id', gymId)
      .eq('status', 'completado')
      .order('paid_at', { ascending: true }),
    supabase.from('gymflow_terminals').select('id, status').eq('gym_id', gymId),
    supabase
      .from('gymflow_access_logs')
      .select('member_id, event_type, status, event_timestamp')
      .eq('gym_id', gymId)
      .gte('event_timestamp', new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString())
      .order('event_timestamp', { ascending: false })
  ]);

  const completedPayments = payments || [];
  const mrrCents = completedPayments
    .filter((p) => new Date(p.paid_at) >= startOfMonth)
    .reduce((acc, p) => acc + (p.amount_cents || 0), 0);

  const totalRevenueCents = completedPayments.reduce((acc, p) => acc + (p.amount_cents || 0), 0);

  // Agrupar serie mensual real (si no hay pagos, devolver array vacío para Empty State)
  const monthlyMap = new Map();
  for (const p of completedPayments) {
    const dt = new Date(p.paid_at);
    const key = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
    monthlyMap.set(key, (monthlyMap.get(key) || 0) + (p.amount_cents || 0));
  }
  const revenueSeries = Array.from(monthlyMap.entries())
    .slice(-6)
    .map(([month, amountCents]) => ({ month, amount: amountCents / 100 }));

  const latestByMember = new Map();
  for (const row of todayLogs || []) {
    if (!row.member_id || row.status !== 'PERMITIDO') continue;
    if (!latestByMember.has(row.member_id)) {
      latestByMember.set(row.member_id, row.event_type);
    }
  }
  const activeOccupancy = Array.from(latestByMember.values()).filter((t) => t === 'ENTRADA').length;
  const onlineTerminals = (terminals || []).filter((t) => t.status === 'online').length;

  return res.json({
    gymName: gym?.name || 'Sede Principal',
    maxCapacity: gym?.max_capacity || 220,
    activeOccupancy,
    totalMembers: totalMembers || 0,
    activeMembers: activeMembers || 0,
    mrr: mrrCents / 100,
    totalRevenue: totalRevenueCents / 100,
    onlineTerminals,
    totalTerminals: (terminals || []).length,
    revenueSeries
  });
});

// ============================================================================
// Socios (superadmin y staff — member recibe 403 Forbidden) con paginación real
// ============================================================================
app.get('/api/members', requireAuth, requireRole(['superadmin', 'staff']), async (req, res) => {
  const gymId = requireGymId(req, res);
  if (!gymId) return;

  const parsed = paginationQuerySchema.safeParse(req.query);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const { page, limit, search, status } = parsed.data;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = getSupabaseAdmin();
  let query = supabase
    .from('gymflow_members')
    .select('*, plan:gymflow_plans(id, name, price_cents)', { count: 'exact' })
    .eq('gym_id', gymId)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (status && ['activo', 'vencido', 'suspendido'].includes(status)) {
    query = query.eq('status', status);
  }
  if (search) {
    const safeSearch = search.replace(/[%_,()]/g, '');
    query = query.or(`full_name.ilike.%${safeSearch}%,email.ilike.%${safeSearch}%`);
  }

  const { data, count, error } = await query;
  if (error) {
    return res.status(500).json({ error: 'Error al consultar el directorio de socios.' });
  }

  return res.json({
    data: data || [],
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages: Math.max(1, Math.ceil((count || 0) / limit))
    }
  });
});

app.post('/api/members', requireAuth, requireRole(['superadmin', 'staff']), async (req, res) => {
  const gymId = requireGymId(req, res);
  if (!gymId) return;

  const parsed = memberCreateSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('gymflow_members')
    .insert({ ...parsed.data, gym_id: gymId })
    .select('*')
    .single();

  if (error) {
    return res.status(400).json({ error: 'No se pudo registrar el socio. Verifica si el correo ya existe.' });
  }

  return res.status(201).json({ data });
});

// ============================================================================
// Planes de Suscripción
// ============================================================================
app.get('/api/plans', requireAuth, async (req, res) => {
  const gymId = requireGymId(req, res);
  if (!gymId) return;

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('gymflow_plans')
    .select('*')
    .eq('gym_id', gymId)
    .order('price_cents', { ascending: true });

  if (error) return res.status(500).json({ error: 'Error al obtener planes.' });
  return res.json({ data: data || [] });
});

app.post('/api/plans', requireAuth, requireRole(['superadmin']), async (req, res) => {
  const gymId = requireGymId(req, res);
  if (!gymId) return;

  const parsed = planCreateSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('gymflow_plans')
    .insert({ ...parsed.data, gym_id: gymId })
    .select('*')
    .single();

  if (error) return res.status(400).json({ error: 'No se pudo crear el plan.' });
  return res.status(201).json({ data });
});

// ============================================================================
// Pagos (GET exclusivo superadmin; POST permitido a superadmin y staff en caja)
// ============================================================================
app.get('/api/payments', requireAuth, requireRole(['superadmin']), async (req, res) => {
  const gymId = requireGymId(req, res);
  if (!gymId) return;

  const parsed = paginationQuerySchema.safeParse(req.query);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const { page, limit } = parsed.data;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const supabase = getSupabaseAdmin();
  const { data, count, error } = await supabase
    .from('gymflow_payments')
    .select('*, member:gymflow_members(id, full_name, email)', { count: 'exact' })
    .eq('gym_id', gymId)
    .order('paid_at', { ascending: false })
    .range(from, to);

  if (error) return res.status(500).json({ error: 'Error al consultar pagos.' });

  return res.json({
    data: data || [],
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages: Math.max(1, Math.ceil((count || 0) / limit))
    }
  });
});

app.post('/api/payments', requireAuth, requireRole(['superadmin', 'staff']), async (req, res) => {
  const gymId = requireGymId(req, res);
  if (!gymId) return;

  const parsed = paymentCreateSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const supabase = getSupabaseAdmin();
  const { data: targetMember } = await supabase
    .from('gymflow_members')
    .select('id')
    .eq('id', parsed.data.member_id)
    .eq('gym_id', gymId)
    .maybeSingle();

  if (!targetMember) {
    return res.status(404).json({ error: 'El socio especificado no pertenece a esta sede.' });
  }

  if (parsed.data.plan_id) {
    const { data: targetPlan } = await supabase
      .from('gymflow_plans')
      .select('id')
      .eq('id', parsed.data.plan_id)
      .eq('gym_id', gymId)
      .maybeSingle();

    if (!targetPlan) {
      return res.status(404).json({ error: 'El plan seleccionado no pertenece a esta sede.' });
    }
  }

  const { data, error } = await supabase
    .from('gymflow_payments')
    .insert({
      ...parsed.data,
      gym_id: gymId,
      recorded_by: req.auth.userId,
      status: 'completado',
      paid_at: new Date().toISOString()
    })
    .select('*')
    .single();

  if (error) return res.status(400).json({ error: 'No se pudo registrar el cobro.' });

  // Renovar vigencia del socio por 30 días automáticamente al cobrar membresía
  if (parsed.data.plan_id) {
    const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    await supabase
      .from('gymflow_members')
      .update({ status: 'activo', plan_id: parsed.data.plan_id, valid_until: nextMonth })
      .eq('id', parsed.data.member_id)
      .eq('gym_id', gymId);
  }

  return res.status(201).json({ data });
});

// ============================================================================
// Terminales Edge ZKTeco (EXCLUSIVO superadmin)
// ============================================================================
app.get('/api/terminals', requireAuth, requireRole(['superadmin']), async (req, res) => {
  const gymId = requireGymId(req, res);
  if (!gymId) return;

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('gymflow_terminals')
    .select('*')
    .eq('gym_id', gymId)
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: 'Error al consultar terminales Edge.' });
  return res.json({ data: data || [] });
});

app.post('/api/terminals', requireAuth, requireRole(['superadmin']), async (req, res) => {
  const gymId = requireGymId(req, res);
  if (!gymId) return;

  const parsed = terminalCreateSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('gymflow_terminals')
    .insert({ ...parsed.data, gym_id: gymId, status: 'offline' })
    .select('*')
    .single();

  if (error) return res.status(400).json({ error: 'No se pudo registrar la terminal.' });
  return res.status(201).json({ data });
});

// ============================================================================
// Control de Acceso QR Firmado (HMAC-SHA256) + Reloj de Entrenamiento Real
// ============================================================================
app.get('/api/access/logs', requireAuth, async (req, res) => {
  const gymId = requireGymId(req, res);
  if (!gymId) return;

  const parsed = paginationQuerySchema.safeParse(req.query);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const { page, limit } = parsed.data;
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const supabase = getSupabaseAdmin();

  let query = supabase
    .from('gymflow_access_logs')
    .select('*', { count: 'exact' })
    .eq('gym_id', gymId)
    .order('event_timestamp', { ascending: false })
    .range(from, to);

  // Un member jamás puede ver accesos de otros socios
  if (req.auth.role === 'member') {
    const { data: selfMember } = await supabase
      .from('gymflow_members')
      .select('id')
      .eq('user_id', req.auth.userId)
      .maybeSingle();

    if (!selfMember) {
      return res.json({ data: [], activeWorkouts: [], pagination: { page, limit, total: 0, totalPages: 1 } });
    }
    query = query.eq('member_id', selfMember.id);
  }

  const { data, count, error } = await query;
  if (error) return res.status(500).json({ error: 'Error al obtener registros de acceso.' });

  // Construir lista de socios entrenando actualmente (solo para superadmin y staff)
  let activeWorkouts = [];
  if (req.auth.role !== 'member') {
    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);
    const { data: todayLogs } = await supabase
      .from('gymflow_access_logs')
      .select('member_id, member_name, event_type, status, terminal_name, event_timestamp')
      .eq('gym_id', gymId)
      .gte('event_timestamp', startOfToday.toISOString())
      .order('event_timestamp', { ascending: false });

    const seen = new Set();
    for (const row of todayLogs || []) {
      if (!row.member_id || row.status !== 'PERMITIDO' || seen.has(row.member_id)) continue;
      seen.add(row.member_id);
      if (row.event_type === 'ENTRADA') {
        activeWorkouts.push({
          member_id: row.member_id,
          member_name: row.member_name,
          started_at: row.event_timestamp,
          terminal_name: row.terminal_name
        });
      }
    }
  }

  return res.json({
    data: data || [],
    activeWorkouts,
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages: Math.max(1, Math.ceil((count || 0) / limit))
    }
  });
});

app.post('/api/access/qr-issue', requireAuth, async (req, res) => {
  const gymId = requireGymId(req, res);
  if (!gymId) return;

  const supabase = getSupabaseAdmin();
  let targetMemberId;

  if (req.auth.role === 'member') {
    const { data: selfMember } = await supabase
      .from('gymflow_members')
      .select('id, status')
      .eq('user_id', req.auth.userId)
      .eq('gym_id', gymId)
      .maybeSingle();

    if (!selfMember) {
      return res.status(404).json({ error: 'No tienes un perfil de socio activo en esta sede.' });
    }
    targetMemberId = selfMember.id;
  } else {
    targetMemberId = req.body?.member_id || null;
    if (!targetMemberId) {
      return res.status(400).json({ error: 'Se requiere member_id para emitir un pase desde recepción.' });
    }
    const { data: verifiedMember } = await supabase
      .from('gymflow_members')
      .select('id')
      .eq('id', targetMemberId)
      .eq('gym_id', gymId)
      .maybeSingle();

    if (!verifiedMember) {
      return res.status(404).json({ error: 'El socio solicitado no pertenece a esta sede.' });
    }
  }

  const issued = issueSignedQrToken({ memberId: targetMemberId, gymId, ttlSeconds: 60 });
  return res.json(issued);
});

app.post('/api/access/verify', requireAuth, requireRole(['superadmin', 'staff']), async (req, res) => {
  const gymId = requireGymId(req, res);
  if (!gymId) return;

  const parsed = qrVerifySchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const verification = verifySignedQrToken(parsed.data.token);
  if (!verification.valid) {
    return res.status(401).json({ allowed: false, reason: verification.reason });
  }

  if (verification.payload.gymId !== gymId) {
    return res.status(403).json({ allowed: false, reason: 'El pase QR pertenece a otra sede.' });
  }

  const supabase = getSupabaseAdmin();
  const { data: member } = await supabase
    .from('gymflow_members')
    .select('id, full_name, status, valid_until')
    .eq('id', verification.payload.memberId)
    .eq('gym_id', gymId)
    .maybeSingle();

  if (!member) {
    return res.status(404).json({ allowed: false, reason: 'Socio no encontrado en esta sede.' });
  }

  const isExpired = member.valid_until ? new Date(member.valid_until) < new Date() : false;
  const isAllowed = member.status === 'activo' && !isExpired;
  const nowIso = new Date().toISOString();

  if (!isAllowed) {
    const denialReason = isExpired ? 'Membresía vencida' : `Membresía en estado: ${member.status}`;
    const { data: deniedLog } = await supabase
      .from('gymflow_access_logs')
      .insert({
        gym_id: gymId,
        member_id: member.id,
        member_name: member.full_name,
        terminal_name: parsed.data.terminal_name,
        event_type: 'ENTRADA',
        status: 'DENEGADO',
        method: 'QR',
        denial_reason: denialReason,
        event_timestamp: nowIso
      })
      .select('*')
      .single();

    return res.status(200).json({ allowed: false, reason: denialReason, log: deniedLog });
  }

  const { data: lastPermitted } = await supabase
    .from('gymflow_access_logs')
    .select('id, event_type, event_timestamp')
    .eq('member_id', member.id)
    .eq('status', 'PERMITIDO')
    .order('event_timestamp', { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextEvent = computeNextAccessEvent(lastPermitted, nowIso, parsed.data.event_type || null);
  const { data: accessLog, error: logErr } = await supabase
    .from('gymflow_access_logs')
    .insert({
      gym_id: gymId,
      member_id: member.id,
      member_name: member.full_name,
      terminal_name: parsed.data.terminal_name,
      event_type: nextEvent.event_type,
      status: 'PERMITIDO',
      method: 'QR',
      duration_minutes: nextEvent.duration_minutes,
      event_timestamp: nextEvent.event_timestamp
    })
    .select('*')
    .single();

  if (logErr) return res.status(500).json({ error: 'No se pudo registrar el evento de acceso.' });

  return res.json({
    allowed: true,
    eventType: nextEvent.event_type,
    durationMinutes: nextEvent.duration_minutes,
    member: { id: member.id, full_name: member.full_name },
    log: accessLog
  });
});

// ============================================================================
// Webhook ZKTeco Offline-Ready (evento individual o lote de eventos con HMAC)
// ============================================================================
app.post('/api/zkteco/webhook', async (req, res) => {
  const sigCheck = verifyZktecoWebhook({
    rawBody: req.rawBody || JSON.stringify(req.body || {}),
    signatureHeader: req.headers['x-zkteco-signature'],
    timestampHeader: req.headers['x-zkteco-timestamp']
  });

  if (!sigCheck.valid) {
    return res.status(401).json({ error: sigCheck.reason });
  }

  const parsed = zktecoWebhookSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const eventsList = Array.isArray(parsed.data)
    ? parsed.data
    : 'events' in parsed.data
      ? parsed.data.events
      : [parsed.data];

  // Ordenar cronológicamente por event_timestamp original para preservar ENTRADA -> SALIDA en lotes offline
  const sortedEvents = [...eventsList].sort(
    (a, b) => new Date(a.event_timestamp || Date.now()) - new Date(b.event_timestamp || Date.now())
  );

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return res.status(503).json({ error: 'Supabase no configurado en el servidor.' });
  }

  const results = [];

  for (const evt of sortedEvents) {
    const { data: terminal } = await supabase
      .from('gymflow_terminals')
      .select('id, gym_id, name')
      .eq('device_sn', evt.device_sn)
      .maybeSingle();

    const gymId = terminal?.gym_id || evt.gym_id;
    if (!gymId) {
      results.push({ external_event_id: evt.external_event_id || null, status: 'OMITIDO', reason: 'Terminal no registrada' });
      continue;
    }

    if (terminal?.id) {
      await supabase
        .from('gymflow_terminals')
        .update({ status: 'online', last_heartbeat_at: new Date().toISOString() })
        .eq('id', terminal.id);
    }

    let memberQuery = supabase
      .from('gymflow_members')
      .select('id, full_name, status, valid_until')
      .eq('gym_id', gymId);

    if (evt.member_id) {
      memberQuery = memberQuery.eq('id', evt.member_id);
    } else if (evt.biometric_uid) {
      memberQuery = memberQuery.eq('biometric_uid', evt.biometric_uid);
    } else {
      results.push({ external_event_id: evt.external_event_id || null, status: 'DENEGADO', reason: 'Sin identificador de socio' });
      continue;
    }

    const { data: member } = await memberQuery.maybeSingle();
    const originalTs = evt.event_timestamp || new Date().toISOString();

    if (!member) {
      results.push({ external_event_id: evt.external_event_id || null, status: 'DENEGADO', reason: 'Socio no encontrado' });
      continue;
    }

    const isExpired = member.valid_until ? new Date(member.valid_until) < new Date(originalTs) : false;
    const isAllowed = member.status === 'activo' && !isExpired;

    const { data: lastPermitted } = await supabase
      .from('gymflow_access_logs')
      .select('id, event_type, event_timestamp')
      .eq('member_id', member.id)
      .eq('status', 'PERMITIDO')
      .lte('event_timestamp', originalTs)
      .order('event_timestamp', { ascending: false })
      .limit(1)
      .maybeSingle();

    const nextEvent = computeNextAccessEvent(lastPermitted, originalTs, evt.event_type || null);

    const record = {
      gym_id: gymId,
      member_id: member.id,
      terminal_id: terminal?.id || null,
      member_name: member.full_name,
      terminal_name: terminal?.name || evt.device_sn,
      event_type: isAllowed ? nextEvent.event_type : 'ENTRADA',
      status: isAllowed ? 'PERMITIDO' : 'DENEGADO',
      method: evt.method || 'ZKTECO',
      duration_minutes: isAllowed ? nextEvent.duration_minutes : null,
      denial_reason: isAllowed ? null : isExpired ? 'Membresía vencida' : `Estado: ${member.status}`,
      external_event_id: evt.external_event_id || null,
      event_timestamp: originalTs,
      synced_at: new Date().toISOString()
    };

    const { error: insertErr } = evt.external_event_id
      ? await supabase.from('gymflow_access_logs').upsert(record, { onConflict: 'gym_id,external_event_id', ignoreDuplicates: true })
      : await supabase.from('gymflow_access_logs').insert(record);

    results.push({
      external_event_id: evt.external_event_id || null,
      member_id: member.id,
      event_type: record.event_type,
      status: insertErr ? 'ERROR' : record.status,
      duration_minutes: record.duration_minutes,
      event_timestamp: originalTs
    });
  }

  return res.json({ processed: results.length, results });
});

// ============================================================================
// Integración Gemini Parametrizada (GEMINI_MODEL) + Rate Limit
// ============================================================================
app.post('/api/gemini/coach', requireAuth, async (req, res) => {
  const rate = checkRateLimit(`coach:${req.auth.userId}`, { maxRequests: 6, windowMs: 60_000 });
  if (!rate.allowed) {
    return res.status(429).json({
      error: `Límite de consultas alcanzado. Intenta nuevamente en ${rate.retryAfterSec} segundos.`
    });
  }

  const parsed = coachRequestSchema.safeParse(req.body);
  if (!parsed.success) return sendValidationError(res, parsed.error);

  const metrics = parsed.data;
  const macros = calculateMifflinStJeor(metrics);

  let aiRoutine = null;
  let modelUsed = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  try {
    const prompt = `Eres un entrenador deportivo de alto rendimiento. Responde ÚNICAMENTE JSON válido en español con la estructura {"days":[{"dayNumber":"DÍA 1","focus":"...","exercises":"...","duration":"70 min"}]}. Crea exactamente ${metrics.trainingDays} días de entrenamiento para objetivo "${macros.goalLabel}", nivel "${metrics.experienceLevel}", peso ${metrics.weight} kg, estatura ${metrics.height} cm, edad ${metrics.age} años, sexo ${metrics.gender}.`;
    const geminiRes = await callGeminiText(prompt);
    modelUsed = geminiRes.model;
    if (geminiRes.text) {
      const parsedJson = parseGeminiJson(geminiRes.text);
      if (Array.isArray(parsedJson?.days) && parsedJson.days.length > 0) {
        aiRoutine = parsedJson.days;
      }
    }
  } catch {
    aiRoutine = null;
  }

  // Guardar plan en PostgreSQL si el socio está vinculado
  const supabase = getSupabaseAdmin();
  if (supabase && req.auth.gymId) {
    const { data: member } = await supabase
      .from('gymflow_members')
      .select('id')
      .eq('user_id', req.auth.userId)
      .maybeSingle();

    if (member?.id) {
      await supabase.from('gymflow_ai_plans').insert({
        gym_id: req.auth.gymId,
        member_id: member.id,
        metrics_json: metrics,
        macros_json: macros,
        routine_json: aiRoutine || [],
        model_used: modelUsed
      });
    }
  }

  return res.json({
    macros,
    routine: aiRoutine,
    modelUsed,
    remainingRequests: rate.remaining
  });
});

app.post('/api/gemini/admin/insights', requireAuth, requireRole(['superadmin']), async (req, res) => {
  const gymId = requireGymId(req, res);
  if (!gymId) return;

  const rate = checkRateLimit(`admin:${req.auth.userId}`, { maxRequests: 10, windowMs: 60_000 });
  if (!rate.allowed) {
    return res.status(429).json({
      error: `Límite de consultas administrativas alcanzado. Espera ${rate.retryAfterSec} segundos.`
    });
  }

  const supabase = getSupabaseAdmin();
  const [{ count: totalMembers }, { count: activeMembers }, { data: payments }] = await Promise.all([
    supabase.from('gymflow_members').select('id', { count: 'exact', head: true }).eq('gym_id', gymId),
    supabase.from('gymflow_members').select('id', { count: 'exact', head: true }).eq('gym_id', gymId).eq('status', 'activo'),
    supabase.from('gymflow_payments').select('amount_cents').eq('gym_id', gymId).eq('status', 'completado')
  ]);

  const totalRevenue = (payments || []).reduce((sum, p) => sum + (p.amount_cents || 0), 0) / 100;
  const question = typeof req.body?.question === 'string' ? req.body.question.slice(0, 400) : 'Analiza la salud financiera y retención del gimnasio.';

  try {
    const prompt = `Eres un asesor financiero de gimnasios. Responde en español en formato JSON {"summary":"...","recommendations":["...","..."]}. Métricas reales de PostgreSQL: socios totales=${totalMembers || 0}, socios activos=${activeMembers || 0}, ingresos completados=$${totalRevenue.toFixed(2)}. Consulta del dueño: ${question}`;
    const geminiRes = await callGeminiText(prompt);
    if (geminiRes.text) {
      return res.json({
        modelUsed: geminiRes.model,
        metricsSnapshot: { totalMembers: totalMembers || 0, activeMembers: activeMembers || 0, totalRevenue },
        insight: parseGeminiJson(geminiRes.text)
      });
    }
  } catch (err) {
    return res.status(502).json({ error: `No se pudo generar el análisis con Gemini: ${err.message}` });
  }

  return res.json({
    modelUsed: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    metricsSnapshot: { totalMembers: totalMembers || 0, activeMembers: activeMembers || 0, totalRevenue },
    insight: {
      summary: 'Configura GEMINI_API_KEY en el servidor para habilitar recomendaciones generativas en tiempo real.',
      recommendations: [
        'Registra planes y pagos reales para calcular la evolución del MRR.',
        'Activa el Edge Connector ZKTeco para medir aforo y permanencia promedio.'
      ]
    }
  });
});

export default app;
