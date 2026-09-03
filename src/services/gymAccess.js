import { supabase } from '../lib/supabase';

/**
 * Consulta registros de accesos a torniquetes en Supabase
 */
export async function getAccessLogs(limit = 10) {
  try {
    const { data, error } = await supabase
      .from('access_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data;
  } catch (err) {
    console.warn('Tabla access_logs no disponible o sin registros:', err.message);
    return null;
  }
}

/**
 * Registra un nuevo evento de pase en Supabase
 */
export async function recordAccessLog({ userId, userName, role, terminal, status }) {
  try {
    const { data, error } = await supabase
      .from('access_logs')
      .insert([
        {
          user_id: userId,
          user_name: userName,
          role,
          terminal,
          status,
          created_at: new Date().toISOString()
        }
      ])
      .select();

    if (error) throw error;
    return data;
  } catch (err) {
    console.warn('No se pudo insertar en access_logs de Supabase:', err.message);
    return null;
  }
}
