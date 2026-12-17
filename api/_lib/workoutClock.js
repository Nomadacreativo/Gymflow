/**
 * Lógica de Reloj de Entrenamiento Real basada en registros ENTRADA / SALIDA
 * de `gymflow_access_logs`.
 * - Una ENTRADA permitida del día actual sin SALIDA posterior mantiene la sesión abierta.
 * - Al registrar SALIDA se calcula `duration_minutes` real respecto a la última ENTRADA.
 * - Las sesiones de días anteriores sin SALIDA se consideran cerradas automáticamente al fin del día.
 */

export function isSameUtcDay(isoA, isoB) {
  const a = new Date(isoA);
  const b = new Date(isoB);
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
}

/**
 * Determina el estado actual del reloj de entrenamiento de un socio dado su historial reciente
 * ordenado de forma descendente por `event_timestamp`.
 */
export function resolveActiveWorkoutSession(memberLogs = [], now = new Date()) {
  const permittedLogs = memberLogs
    .filter((log) => (log.status || '').toUpperCase() === 'PERMITIDO')
    .sort((a, b) => new Date(b.event_timestamp || b.created_at) - new Date(a.event_timestamp || a.created_at));

  if (permittedLogs.length === 0) {
    return { isActive: false, startedAt: null, autoClosedPrevious: false };
  }

  const latest = permittedLogs[0];
  const latestTs = latest.event_timestamp || latest.created_at;

  if (latest.event_type === 'ENTRADA') {
    if (isSameUtcDay(latestTs, now.toISOString())) {
      return {
        isActive: true,
        startedAt: latestTs,
        logId: latest.id || null,
        terminalName: latest.terminal_name || 'Torniquete Principal',
        autoClosedPrevious: false
      };
    }
    // Sesión de un día anterior: se considera cerrada al fin de ese día
    return {
      isActive: false,
      startedAt: null,
      autoClosedPrevious: true,
      lastClosedAt: endOfDayIso(latestTs)
    };
  }

  return {
    isActive: false,
    startedAt: null,
    lastDurationMinutes: latest.duration_minutes ?? null,
    autoClosedPrevious: false
  };
}

export function endOfDayIso(isoTimestamp) {
  const d = new Date(isoTimestamp);
  d.setUTCHours(23, 59, 59, 999);
  return d.toISOString();
}

/**
 * Calcula el próximo tipo de evento (ENTRADA o SALIDA) y duración real en minutos
 */
export function computeNextAccessEvent(latestPermittedLog, incomingEventTimestamp = new Date().toISOString(), forcedEventType = null) {
  const eventTime = new Date(incomingEventTimestamp);
  const hasOpenEntryToday =
    latestPermittedLog &&
    latestPermittedLog.event_type === 'ENTRADA' &&
    isSameUtcDay(latestPermittedLog.event_timestamp || latestPermittedLog.created_at, eventTime.toISOString());

  const eventType = forcedEventType || (hasOpenEntryToday ? 'SALIDA' : 'ENTRADA');

  let durationMinutes = null;
  if (eventType === 'SALIDA' && hasOpenEntryToday) {
    const startMs = new Date(latestPermittedLog.event_timestamp || latestPermittedLog.created_at).getTime();
    const diffMs = Math.max(0, eventTime.getTime() - startMs);
    durationMinutes = Math.max(1, Math.round(diffMs / 60000));
  }

  return {
    event_type: eventType,
    duration_minutes: durationMinutes,
    event_timestamp: eventTime.toISOString()
  };
}

export function formatElapsedClock(startedAtIso, nowMs = Date.now()) {
  if (!startedAtIso) return '00:00:00';
  const elapsedSec = Math.max(0, Math.floor((nowMs - new Date(startedAtIso).getTime()) / 1000));
  const hrs = String(Math.floor(elapsedSec / 3600)).padStart(2, '0');
  const mins = String(Math.floor((elapsedSec % 3600) / 60)).padStart(2, '0');
  const secs = String(elapsedSec % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}
