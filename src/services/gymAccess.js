import { supabase, isSupabaseConfigured } from '../lib/supabase';

const STORAGE_KEY = 'gymflow_access_history';

/**
 * Obtiene el historial de accesos guardado localmente en el dispositivo
 */
export function getStoredLocalLogs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Guarda un registro de acceso en el almacenamiento local
 */
export function saveStoredLocalLog(logItem) {
  try {
    const existing = getStoredLocalLogs();
    const updated = [logItem, ...existing].slice(0, 30);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

/**
 * Borra el historial de accesos local (para restablecer datos limpios)
 */
export function clearLocalAccessLogs() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignorar
  }
}

/**
 * Consulta registros de accesos a torniquetes en Supabase con fallback local
 */
export async function getAccessLogs(limit = 10) {
  const localLogs = getStoredLocalLogs();

  if (!isSupabaseConfigured) {
    return localLogs;
  }

  try {
    const { data, error } = await supabase
      .from('access_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      return localLogs;
    }

    if (Array.isArray(data) && data.length > 0) {
      // Formatear al esquema de la interfaz
      return data.map(item => ({
        id: item.id?.toString() || String(Date.now()),
        user: item.user_name || item.user_id || 'Socio',
        role: item.role || 'Socio',
        time: item.created_at ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Reciente',
        type: item.terminal || 'Entrada Torniquete #1',
        status: item.status || 'Permitido'
      }));
    }

    return localLogs;
  } catch (err) {
    console.warn('Tabla access_logs no disponible en Supabase, utilizando almacenamiento local:', err.message);
    return localLogs;
  }
}

/**
 * Registra un nuevo evento de pase en Supabase y localmente
 */
export async function recordAccessLog({ userId, userName, role, terminal, status }) {
  const localLogItem = {
    id: Date.now().toString(),
    user: userName || 'Socio',
    role: role || 'Socio Pro',
    time: 'Justo ahora',
    type: terminal || 'Entrada Torniquete #1',
    status: status || 'Permitido'
  };

  // Guardar en almacenamiento local primero para disponibilidad inmediata
  saveStoredLocalLog(localLogItem);

  if (!isSupabaseConfigured) {
    return [localLogItem];
  }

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

    if (error) {
      console.warn('Registro guardado en local. Fallo inserción en Supabase:', error.message);
    }
    return data || [localLogItem];
  } catch (err) {
    console.warn('No se pudo insertar en access_logs de Supabase, guardado solo en local:', err.message);
    return [localLogItem];
  }
}
