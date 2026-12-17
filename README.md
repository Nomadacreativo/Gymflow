# Gymflow OS · Gestión Biométrica y Entrenamiento IA

Plataforma unificada web/PWA y Android para administración de gimnasios, control de acceso biométrico con terminales ZKTeco y entrenamiento personalizado con inteligencia artificial.

## Arquitectura Unificada

- **Frontend Web / PWA (`src/`):** React 18 + Vite + Tailwind CSS con sistema de diseño **Cyber-Fitness** (`#0D0221`, `#180736`, `#240E4B`, `#CCFF00`, `#00E5FF`) y carga diferida por rol (`React.lazy` + división de chunks).
- **Backend API (`api/`):** Express / Vercel Serverless sobre **Supabase Auth + PostgreSQL** con políticas RLS por sede (`gym_id`), validación con Zod, firmas HMAC-SHA256 en tiempo constante y límite de peticiones por usuario.
- **Base de Datos (`supabase/migrations/`):** Migración SQL idempotente con soporte multi-sede (`gymflow_gyms`, `gymflow_plans`, `gymflow_members`, `gymflow_payments`, `gymflow_terminals`, `gymflow_access_logs`, `gymflow_ai_plans`, `gymflow_classes`).
- **App Android (`app/`):** Kotlin + Jetpack Compose (Material 3) compilada mediante Gradle y distribuida como APK.

## Roles (RBAC desde `app_metadata.role`)

| Rol | Interfaz | Capacidades |
| --- | --- | --- |
| `superadmin` | Barra lateral completa | Dashboard financiero (MRR real), socios, planes, pagos, accesos, terminales ZKTeco, personal y Asistente Gemini Admin. |
| `staff` | Barra lateral operativa | Validador QR en vivo, relojes activos, alta de socios y cobro en caja (sin MRR global ni secretos). |
| `member` | Navegación inferior móvil | Pase QR dinámico firmado, reloj de entrenamiento en vivo, Entrenador IA (Mifflin-St Jeor), progreso y membresía. |

## Configuración y Desarrollo

1. Copia `.env.example` a `.env` y completa las credenciales de tu proyecto Supabase, llaves HMAC y `GEMINI_API_KEY`.
2. Ejecuta `/supabase/migrations/20261216000000_gymflow_unified_schema.sql` en el Editor SQL de Supabase y asigna tu primer `superadmin` + `gym_id`.
3. Comandos locales:

```bash
npm install
npm run dev
npm run lint
node --test test/*.test.mjs
npm run build
```
