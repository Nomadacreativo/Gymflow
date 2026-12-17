import { apiRequest } from './apiClient';

/**
 * Obtiene logs de acceso paginados y sesiones activas reales desde /api/access/logs
 */
export async function getAccessLogs({ page = 1, limit = 20 } = {}) {
  return apiRequest('/api/access/logs', {
    method: 'GET',
    query: { page, limit }
  });
}

/**
 * Emite un código QR firmado con HMAC-SHA256 de corta duración desde /api/access/qr-issue
 */
export async function issueSignedQrPass(memberId = null) {
  return apiRequest('/api/access/qr-issue', {
    method: 'POST',
    body: memberId ? { member_id: memberId } : {}
  });
}

/**
 * Valida un código QR firmado en servidor (/api/access/verify) registrando ENTRADA o SALIDA real
 */
export async function verifySignedQrPass({ token, terminalName = 'Torniquete Principal', eventType = undefined }) {
  return apiRequest('/api/access/verify', {
    method: 'POST',
    body: {
      token,
      terminal_name: terminalName,
      ...(eventType ? { event_type: eventType } : {})
    }
  });
}
