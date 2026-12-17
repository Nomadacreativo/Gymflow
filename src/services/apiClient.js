import { supabase } from '../lib/supabase';

/**
 * Cliente HTTP autenticado contra la capa API /api/* (Express / Vercel Serverless)
 * Adjunta el JWT real de Supabase Auth en cabecera Authorization: Bearer
 */
export async function apiRequest(path, { method = 'GET', body = null, query = null } = {}) {
  let token = null;
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    token = data?.session?.access_token || null;
  }

  let url = path;
  if (query && typeof query === 'object') {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        params.set(k, String(v));
      }
    });
    const qs = params.toString();
    if (qs) url = `${path}?${qs}`;
  }

  const headers = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(payload?.error || `Error de servidor (${response.status})`);
    err.status = response.status;
    err.details = payload?.details || null;
    throw err;
  }

  return payload;
}
