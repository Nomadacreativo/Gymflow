import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://mcsnngtokkluyfgjtnyv.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jc25uZ3Rva2tsdXlmZ2p0bnl2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODgyODc4MTAsImV4cCI6MjEwMzg2MzgxMH0.Gel5Jl3E8NdOxp9sHTEzxAd02ge8Kn5my_XEquWvBx0';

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
