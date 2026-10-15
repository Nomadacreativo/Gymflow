import { supabase, isSupabaseConfigured } from './lib/supabase';

export { supabase, isSupabaseConfigured };

/**
 * Checks connection health to Supabase instance
 */
export async function checkSupabaseConnection() {
  if (!isSupabaseConfigured) {
    return {
      connected: false,
      configured: false,
      error: 'Variables VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY pendientes de configurar en .env',
      url: null
    };
  }

  try {
    const res = await supabase.auth.getSession();
    const error = res?.error;
    return {
      connected: !error,
      configured: true,
      error: error ? error.message : null,
      url: supabase.supabaseUrl
    };
  } catch (err) {
    return {
      connected: false,
      configured: true,
      error: err?.message || 'Error de red con Supabase',
      url: supabase.supabaseUrl
    };
  }
}
