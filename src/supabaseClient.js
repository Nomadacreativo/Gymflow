import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://mcsnngtokkluyfgjtnyv.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_x5_PpDh2nfc9De1X48PE5g_qRAV1gWZ';

export const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Checks connection health to Supabase instance
 */
export async function checkSupabaseConnection() {
  try {
    const { data, error } = await supabase.auth.getSession();
    return {
      connected: !error,
      error: error ? error.message : null,
      url: supabaseUrl
    };
  } catch (err) {
    return {
      connected: false,
      error: err.message || 'Error de red con Supabase',
      url: supabaseUrl
    };
  }
}
