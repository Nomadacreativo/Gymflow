-- ============================================================================
-- Gymflow OS — Migración Idempotente Unificada (PostgreSQL + Supabase Auth RLS)
-- Roles estrictos desde app_metadata.role: 'superadmin', 'staff', 'member'
-- Soporte multi-sede mediante app_metadata.gym_id
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Funciones auxiliares de seguridad (leídas exclusivamente desde JWT app_metadata)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.gymflow_role()
RETURNS text
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(
    auth.jwt() -> 'app_metadata' ->> 'role',
    'member'
  );
$$;

CREATE OR REPLACE FUNCTION public.gymflow_gym_id()
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
  SELECT NULLIF(auth.jwt() -> 'app_metadata' ->> 'gym_id', '')::uuid;
$$;

-- ----------------------------------------------------------------------------
-- 2. Tabla de Sedes (Única fuente de verdad de capacidad máxima y configuración)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gymflow_gyms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  max_capacity integer NOT NULL DEFAULT 220 CHECK (max_capacity > 0),
  timezone text NOT NULL DEFAULT 'America/Mexico_City',
  address text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 3. Tabla de Planes de Suscripción
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gymflow_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL REFERENCES public.gymflow_gyms(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  price_cents integer NOT NULL CHECK (price_cents >= 0),
  currency text NOT NULL DEFAULT 'USD',
  billing_cycle text NOT NULL DEFAULT 'monthly' CHECK (billing_cycle IN ('monthly', 'quarterly', 'annual', 'day_pass')),
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 4. Tabla de Socios y Perfiles (Vinculada a auth.users)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gymflow_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL REFERENCES public.gymflow_gyms(id) ON DELETE CASCADE,
  user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  plan_id uuid REFERENCES public.gymflow_plans(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'activo' CHECK (status IN ('activo', 'vencido', 'suspendido')),
  valid_until timestamptz,
  biometric_uid text,
  height_cm integer DEFAULT 175 CHECK (height_cm BETWEEN 100 AND 250),
  weight_kg numeric(5,2) DEFAULT 75.0 CHECK (weight_kg BETWEEN 30 AND 250),
  age integer DEFAULT 28 CHECK (age BETWEEN 12 AND 100),
  biological_sex text DEFAULT 'H' CHECK (biological_sex IN ('H', 'M')),
  fitness_goal text DEFAULT 'hypertrophy' CHECK (fitness_goal IN ('hypertrophy', 'cutting', 'strength', 'endurance')),
  training_days integer DEFAULT 4 CHECK (training_days BETWEEN 1 AND 7),
  experience_level text DEFAULT 'Intermedio',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (gym_id, email)
);

-- ----------------------------------------------------------------------------
-- 5. Tabla de Pagos y Flujo Financiero (Fuente real del MRR)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gymflow_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL REFERENCES public.gymflow_gyms(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES public.gymflow_members(id) ON DELETE CASCADE,
  plan_id uuid REFERENCES public.gymflow_plans(id) ON DELETE SET NULL,
  concept text NOT NULL,
  amount_cents integer NOT NULL CHECK (amount_cents >= 0),
  currency text NOT NULL DEFAULT 'USD',
  payment_method text NOT NULL DEFAULT 'tarjeta' CHECK (payment_method IN ('tarjeta', 'efectivo', 'transferencia', 'domiciliacion')),
  status text NOT NULL DEFAULT 'completado' CHECK (status IN ('completado', 'pendiente', 'reembolsado', 'fallido')),
  recorded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  paid_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 6. Tabla de Terminales Edge ZKTeco (Sin secretos almacenados en columnas visibles)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gymflow_terminals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL REFERENCES public.gymflow_gyms(id) ON DELETE CASCADE,
  name text NOT NULL,
  device_sn text NOT NULL,
  lan_ip text,
  protocol text NOT NULL DEFAULT 'OSDP v2 / TCP 4370',
  status text NOT NULL DEFAULT 'offline' CHECK (status IN ('online', 'offline', 'mantenimiento')),
  latency_ms integer,
  last_heartbeat_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (gym_id, device_sn)
);

-- ----------------------------------------------------------------------------
-- 7. Tabla de Accesos y Reloj de Entrenamiento en Vivo (Offline-Ready)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gymflow_access_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL REFERENCES public.gymflow_gyms(id) ON DELETE CASCADE,
  member_id uuid REFERENCES public.gymflow_members(id) ON DELETE SET NULL,
  terminal_id uuid REFERENCES public.gymflow_terminals(id) ON DELETE SET NULL,
  member_name text NOT NULL,
  terminal_name text NOT NULL DEFAULT 'Torniquete Principal',
  event_type text NOT NULL DEFAULT 'ENTRADA' CHECK (event_type IN ('ENTRADA', 'SALIDA')),
  status text NOT NULL DEFAULT 'PERMITIDO' CHECK (status IN ('PERMITIDO', 'DENEGADO')),
  method text NOT NULL DEFAULT 'QR' CHECK (method IN ('QR', 'HUELLA', 'ROSTRO', 'MANUAL', 'ZKTECO')),
  duration_minutes integer CHECK (duration_minutes IS NULL OR duration_minutes >= 0),
  denial_reason text,
  external_event_id text,
  event_timestamp timestamptz NOT NULL DEFAULT now(),
  synced_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (gym_id, external_event_id)
);

-- Asegurar columnas en migraciones incrementales sobre instancias previas
ALTER TABLE public.gymflow_access_logs
  ADD COLUMN IF NOT EXISTS event_type text NOT NULL DEFAULT 'ENTRADA',
  ADD COLUMN IF NOT EXISTS duration_minutes integer,
  ADD COLUMN IF NOT EXISTS external_event_id text,
  ADD COLUMN IF NOT EXISTS event_timestamp timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS synced_at timestamptz NOT NULL DEFAULT now();

-- ----------------------------------------------------------------------------
-- 8. Tabla de Planes Generados por Entrenador IA (Gemini Coach)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gymflow_ai_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL REFERENCES public.gymflow_gyms(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES public.gymflow_members(id) ON DELETE CASCADE,
  metrics_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  macros_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  routine_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  model_used text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 9. Tabla de Clases / Instructores (Google Calendar)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.gymflow_classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id uuid NOT NULL REFERENCES public.gymflow_gyms(id) ON DELETE CASCADE,
  title text NOT NULL,
  instructor_name text NOT NULL,
  room text,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  max_spots integer NOT NULL DEFAULT 20 CHECK (max_spots > 0),
  booked_spots integer NOT NULL DEFAULT 0 CHECK (booked_spots >= 0),
  google_event_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 10. Índices de rendimiento
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_gymflow_members_gym_status ON public.gymflow_members (gym_id, status);
CREATE INDEX IF NOT EXISTS idx_gymflow_members_user_id ON public.gymflow_members (user_id);
CREATE INDEX IF NOT EXISTS idx_gymflow_payments_gym_paid_at ON public.gymflow_payments (gym_id, paid_at DESC);
CREATE INDEX IF NOT EXISTS idx_gymflow_access_logs_gym_ts ON public.gymflow_access_logs (gym_id, event_timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_gymflow_access_logs_member_ts ON public.gymflow_access_logs (member_id, event_timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_gymflow_ai_plans_member_created ON public.gymflow_ai_plans (member_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 11. Seguridad a Nivel de Fila (Row Level Security — RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.gymflow_gyms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gymflow_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gymflow_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gymflow_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gymflow_terminals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gymflow_access_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gymflow_ai_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gymflow_classes ENABLE ROW LEVEL SECURITY;

-- Limpiar políticas anteriores para garantizar idempotencia
DROP POLICY IF EXISTS "gyms_select_same_gym" ON public.gymflow_gyms;
DROP POLICY IF EXISTS "gyms_superadmin_all" ON public.gymflow_gyms;
DROP POLICY IF EXISTS "plans_select_same_gym" ON public.gymflow_plans;
DROP POLICY IF EXISTS "plans_superadmin_all" ON public.gymflow_plans;
DROP POLICY IF EXISTS "members_superadmin_all" ON public.gymflow_members;
DROP POLICY IF EXISTS "members_staff_ops" ON public.gymflow_members;
DROP POLICY IF EXISTS "members_staff_insert" ON public.gymflow_members;
DROP POLICY IF EXISTS "members_staff_update" ON public.gymflow_members;
DROP POLICY IF EXISTS "members_self_select" ON public.gymflow_members;
DROP POLICY IF EXISTS "members_self_update" ON public.gymflow_members;
DROP POLICY IF EXISTS "payments_superadmin_all" ON public.gymflow_payments;
DROP POLICY IF EXISTS "payments_staff_insert" ON public.gymflow_payments;
DROP POLICY IF EXISTS "payments_self_select" ON public.gymflow_payments;
DROP POLICY IF EXISTS "terminals_superadmin_all" ON public.gymflow_terminals;
DROP POLICY IF EXISTS "access_logs_superadmin_all" ON public.gymflow_access_logs;
DROP POLICY IF EXISTS "access_logs_staff_ops" ON public.gymflow_access_logs;
DROP POLICY IF EXISTS "access_logs_self_select" ON public.gymflow_access_logs;
DROP POLICY IF EXISTS "ai_plans_superadmin_all" ON public.gymflow_ai_plans;
DROP POLICY IF EXISTS "ai_plans_self_all" ON public.gymflow_ai_plans;
DROP POLICY IF EXISTS "classes_select_same_gym" ON public.gymflow_classes;
DROP POLICY IF EXISTS "classes_admin_staff_write" ON public.gymflow_classes;

-- gymflow_gyms
CREATE POLICY "gyms_select_same_gym" ON public.gymflow_gyms
  FOR SELECT USING (id = public.gymflow_gym_id());

CREATE POLICY "gyms_superadmin_all" ON public.gymflow_gyms
  FOR ALL USING (public.gymflow_role() = 'superadmin' AND id = public.gymflow_gym_id())
  WITH CHECK (public.gymflow_role() = 'superadmin' AND id = public.gymflow_gym_id());

-- gymflow_plans
CREATE POLICY "plans_select_same_gym" ON public.gymflow_plans
  FOR SELECT USING (gym_id = public.gymflow_gym_id());

CREATE POLICY "plans_superadmin_all" ON public.gymflow_plans
  FOR ALL USING (public.gymflow_role() = 'superadmin' AND gym_id = public.gymflow_gym_id())
  WITH CHECK (public.gymflow_role() = 'superadmin' AND gym_id = public.gymflow_gym_id());

-- gymflow_members
CREATE POLICY "members_superadmin_all" ON public.gymflow_members
  FOR ALL USING (public.gymflow_role() = 'superadmin' AND gym_id = public.gymflow_gym_id())
  WITH CHECK (public.gymflow_role() = 'superadmin' AND gym_id = public.gymflow_gym_id());

CREATE POLICY "members_staff_ops" ON public.gymflow_members
  FOR SELECT USING (public.gymflow_role() = 'staff' AND gym_id = public.gymflow_gym_id());

CREATE POLICY "members_staff_insert" ON public.gymflow_members
  FOR INSERT WITH CHECK (public.gymflow_role() = 'staff' AND gym_id = public.gymflow_gym_id());

CREATE POLICY "members_staff_update" ON public.gymflow_members
  FOR UPDATE USING (public.gymflow_role() = 'staff' AND gym_id = public.gymflow_gym_id())
  WITH CHECK (public.gymflow_role() = 'staff' AND gym_id = public.gymflow_gym_id());

CREATE POLICY "members_self_select" ON public.gymflow_members
  FOR SELECT USING (public.gymflow_role() = 'member' AND user_id = auth.uid());

CREATE POLICY "members_self_update" ON public.gymflow_members
  FOR UPDATE USING (public.gymflow_role() = 'member' AND user_id = auth.uid())
  WITH CHECK (public.gymflow_role() = 'member' AND user_id = auth.uid());

-- gymflow_payments (staff puede registrar cobros en caja, pero nunca ver MRR global ni borrar pagos)
CREATE POLICY "payments_superadmin_all" ON public.gymflow_payments
  FOR ALL USING (public.gymflow_role() = 'superadmin' AND gym_id = public.gymflow_gym_id())
  WITH CHECK (public.gymflow_role() = 'superadmin' AND gym_id = public.gymflow_gym_id());

CREATE POLICY "payments_staff_insert" ON public.gymflow_payments
  FOR INSERT WITH CHECK (public.gymflow_role() = 'staff' AND gym_id = public.gymflow_gym_id());

CREATE POLICY "payments_self_select" ON public.gymflow_payments
  FOR SELECT USING (
    public.gymflow_role() = 'member' AND
    member_id IN (SELECT id FROM public.gymflow_members WHERE user_id = auth.uid())
  );

-- gymflow_terminals (EXCLUSIVO superadmin)
CREATE POLICY "terminals_superadmin_all" ON public.gymflow_terminals
  FOR ALL USING (public.gymflow_role() = 'superadmin' AND gym_id = public.gymflow_gym_id())
  WITH CHECK (public.gymflow_role() = 'superadmin' AND gym_id = public.gymflow_gym_id());

-- gymflow_access_logs
CREATE POLICY "access_logs_superadmin_all" ON public.gymflow_access_logs
  FOR ALL USING (public.gymflow_role() = 'superadmin' AND gym_id = public.gymflow_gym_id())
  WITH CHECK (public.gymflow_role() = 'superadmin' AND gym_id = public.gymflow_gym_id());

CREATE POLICY "access_logs_staff_ops" ON public.gymflow_access_logs
  FOR SELECT USING (public.gymflow_role() = 'staff' AND gym_id = public.gymflow_gym_id());

CREATE POLICY "access_logs_self_select" ON public.gymflow_access_logs
  FOR SELECT USING (
    public.gymflow_role() = 'member' AND
    member_id IN (SELECT id FROM public.gymflow_members WHERE user_id = auth.uid())
  );

-- gymflow_ai_plans
CREATE POLICY "ai_plans_superadmin_all" ON public.gymflow_ai_plans
  FOR ALL USING (public.gymflow_role() = 'superadmin' AND gym_id = public.gymflow_gym_id())
  WITH CHECK (public.gymflow_role() = 'superadmin' AND gym_id = public.gymflow_gym_id());

CREATE POLICY "ai_plans_self_all" ON public.gymflow_ai_plans
  FOR ALL USING (
    public.gymflow_role() = 'member' AND
    member_id IN (SELECT id FROM public.gymflow_members WHERE user_id = auth.uid())
  )
  WITH CHECK (
    public.gymflow_role() = 'member' AND
    member_id IN (SELECT id FROM public.gymflow_members WHERE user_id = auth.uid())
  );

-- gymflow_classes
CREATE POLICY "classes_select_same_gym" ON public.gymflow_classes
  FOR SELECT USING (gym_id = public.gymflow_gym_id());

CREATE POLICY "classes_admin_staff_write" ON public.gymflow_classes
  FOR ALL USING (public.gymflow_role() IN ('superadmin', 'staff') AND gym_id = public.gymflow_gym_id())
  WITH CHECK (public.gymflow_role() IN ('superadmin', 'staff') AND gym_id = public.gymflow_gym_id());

-- ============================================================================
-- NOTA DE DESPLIEGUE (Ejecutar manualmente en Supabase SQL Editor):
-- 1. Crear sede inicial:
--    INSERT INTO public.gymflow_gyms (name, slug, max_capacity)
--    VALUES ('Gymflow Sede Central', 'sede-central', 220)
--    RETURNING id;
-- 2. Asignar rol superadmin y gym_id al dueño real en auth.users:
--    UPDATE auth.users
--    SET raw_app_meta_data = raw_app_meta_data || jsonb_build_object(
--      'role', 'superadmin',
--      'gym_id', '<UUID_DE_TU_SEDE>'
--    )
--    WHERE email = '<TU_CORREO_REAL>';
-- ============================================================================
