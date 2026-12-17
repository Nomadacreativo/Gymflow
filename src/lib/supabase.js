import { createClient } from '@supabase/supabase-js';

function sanitizeEnvValue(val) {
  if (!val || typeof val !== 'string') return null;
  const clean = val.trim();
  if (!clean || clean.includes('your-') || clean.includes('pega_aqui')) return null;
  return clean;
}

const supabaseUrl = sanitizeEnvValue(import.meta.env.VITE_SUPABASE_URL);
const supabasePublishableKey = sanitizeEnvValue(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  (supabaseUrl.startsWith('https://') || supabaseUrl.startsWith('http://')) &&
  supabasePublishableKey &&
  supabasePublishableKey.length >= 20
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;
