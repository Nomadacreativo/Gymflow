import { createClient } from '@supabase/supabase-js';
import { ALLOWED_ROLES } from './schemas.js';

let cachedAdminClient = null;

export function isServerSupabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
}

export function getSupabaseAdmin() {
  if (!isServerSupabaseConfigured()) {
    return null;
  }
  if (!cachedAdminClient) {
    cachedAdminClient = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SECRET_KEY,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );
  }
  return cachedAdminClient;
}

/**
 * Normaliza el rol estrictamente desde app_metadata.role del JWT validado en servidor
 */
export function resolveServerRole(user) {
  const rawRole = user?.app_metadata?.role;
  if (typeof rawRole === 'string' && ALLOWED_ROLES.includes(rawRole)) {
    return rawRole;
  }
  return 'member';
}

export function resolveServerGymId(user) {
  const gymId = user?.app_metadata?.gym_id;
  return typeof gymId === 'string' && gymId.trim().length > 0 ? gymId.trim() : null;
}

/**
 * Middleware Express de autenticación obligatoria contra Supabase Auth
 */
export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token de autorización requerido.' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'Token de autorización vacío.' });
  }

  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return res.status(503).json({
      error: 'Servidor no configurado: faltan variables SUPABASE_URL y SUPABASE_SECRET_KEY.'
    });
  }

  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data?.user) {
      return res.status(401).json({ error: 'Sesión inválida o expirada.' });
    }

    const role = resolveServerRole(data.user);
    const gymId = resolveServerGymId(data.user);

    req.auth = {
      user: data.user,
      userId: data.user.id,
      email: data.user.email || '',
      role,
      gymId
    };
    return next();
  } catch {
    return res.status(401).json({ error: 'No se pudo validar el token de sesión.' });
  }
}

/**
 * Middleware RBAC estricto
 */
export function requireRole(allowedRoles) {
  return (req, res, next) => {
    if (!req.auth || !allowedRoles.includes(req.auth.role)) {
      return res.status(403).json({
        error: 'Acceso denegado: permisos insuficientes para esta operación.'
      });
    }
    return next();
  };
}
