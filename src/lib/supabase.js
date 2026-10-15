import { createClient } from '@supabase/supabase-js';

function sanitizeKey(val) {
  if (!val || typeof val !== 'string') return null;
  let clean = val.trim();
  if (clean.startsWith('VITE_SUPABASE_ANON_KEY=')) clean = clean.replace('VITE_SUPABASE_ANON_KEY=', '').trim();
  if (clean.startsWith('VITE_SUPABASE_PUBLISHABLE_KEY=')) clean = clean.replace('VITE_SUPABASE_PUBLISHABLE_KEY=', '').trim();
  if (clean.includes('pega_aqui') || clean.includes('your_new_anon_key_here') || clean.length < 20) return null;
  return clean;
}

function sanitizeUrl(val) {
  if (!val || typeof val !== 'string') return null;
  let clean = val.trim();
  if (clean.startsWith('VITE_SUPABASE_URL=')) clean = clean.replace('VITE_SUPABASE_URL=', '').trim();
  if (!clean.startsWith('http://') && !clean.startsWith('https://')) return null;
  return clean;
}

const defaultUrl = 'https://igcmvzwwowdrvbujjvmk.supabase.co';
const defaultKey = 'sb_publishable_GxavaevJYilJMev9n_kS-w_Q1zP01ps';

const parsedUrl = sanitizeUrl(import.meta.env.VITE_SUPABASE_URL);
const parsedKey = sanitizeKey(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) || sanitizeKey(import.meta.env.VITE_SUPABASE_ANON_KEY);

export const isSupabaseConfigured = Boolean(parsedUrl && parsedKey);

const supabaseUrl = parsedUrl || defaultUrl;
const supabaseKey = parsedKey || defaultKey;

export const supabase = createClient(
  supabaseUrl,
  supabaseKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);
