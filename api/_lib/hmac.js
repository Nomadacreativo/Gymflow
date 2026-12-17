import crypto from 'node:crypto';

const DEFAULT_QR_TTL_SECONDS = 60;
const DEFAULT_REPLAY_WINDOW_SECONDS = 300;

let ephemeralQrSecret = null;
let ephemeralWebhookSecret = null;

function getQrSecret() {
  if (process.env.QR_SIGNING_SECRET && process.env.QR_SIGNING_SECRET.length >= 16) {
    return process.env.QR_SIGNING_SECRET;
  }
  if (!ephemeralQrSecret) {
    ephemeralQrSecret = crypto.randomBytes(32).toString('hex');
  }
  return ephemeralQrSecret;
}

function getWebhookSecret() {
  if (process.env.ZKTECO_WEBHOOK_SECRET && process.env.ZKTECO_WEBHOOK_SECRET.length >= 16) {
    return process.env.ZKTECO_WEBHOOK_SECRET;
  }
  if (!ephemeralWebhookSecret) {
    ephemeralWebhookSecret = crypto.randomBytes(32).toString('hex');
  }
  return ephemeralWebhookSecret;
}

/**
 * Comparación en tiempo constante para evitar ataques de temporización (timing attacks)
 */
export function constantTimeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length || a.length === 0 || a.length % 2 !== 0) return false;
  try {
    const bufA = Buffer.from(a, 'hex');
    const bufB = Buffer.from(b, 'hex');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

/**
 * Firma un token QR de corta duración con HMAC-SHA256
 */
export function issueSignedQrToken({ memberId, gymId, ttlSeconds = DEFAULT_QR_TTL_SECONDS, secretOverride = null }) {
  const nowSec = Math.floor(Date.now() / 1000);
  const exp = nowSec + ttlSeconds;
  const nonce = crypto.randomBytes(6).toString('hex');
  const payload = {
    mid: memberId,
    gid: gymId,
    iat: nowSec,
    exp,
    n: nonce
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const secret = secretOverride || getQrSecret();
  const signature = crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('hex');

  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt: new Date(exp * 1000).toISOString(),
    ttlSeconds
  };
}

/**
 * Verifica firma HMAC-SHA256 en tiempo constante y expiración del token QR
 */
export function verifySignedQrToken(token, { secretOverride = null, nowMs = Date.now() } = {}) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return { valid: false, reason: 'Formato de código QR inválido' };
  }

  const parts = token.split('.');
  if (parts.length !== 2) {
    return { valid: false, reason: 'Estructura de firma QR inválida' };
  }

  const [encodedPayload, receivedSig] = parts;
  const secret = secretOverride || getQrSecret();
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('hex');

  if (!constantTimeEqualHex(receivedSig, expectedSig)) {
    return { valid: false, reason: 'Firma HMAC-SHA256 inválida' };
  }

  try {
    const decoded = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    const nowSec = Math.floor(nowMs / 1000);
    if (!decoded.mid || !decoded.gid || typeof decoded.exp !== 'number') {
      return { valid: false, reason: 'Carga útil QR incompleta' };
    }
    if (nowSec > decoded.exp) {
      return { valid: false, reason: 'Código QR expirado. Genera un nuevo pase.' };
    }
    return {
      valid: true,
      payload: {
        memberId: decoded.mid,
        gymId: decoded.gid,
        issuedAt: decoded.iat,
        expiresAt: decoded.exp
      }
    };
  } catch {
    return { valid: false, reason: 'Error al decodificar carga útil del QR' };
  }
}

/**
 * Firma y valida cabeceras HMAC + ventana anti-repetición del Edge Connector ZKTeco
 */
export function signZktecoPayload(rawBody, timestampSec, secretOverride = null) {
  const secret = secretOverride || getWebhookSecret();
  return crypto
    .createHmac('sha256', secret)
    .update(`${timestampSec}.${rawBody}`)
    .digest('hex');
}

export function verifyZktecoWebhook({
  rawBody,
  signatureHeader,
  timestampHeader,
  replayWindowSeconds = DEFAULT_REPLAY_WINDOW_SECONDS,
  secretOverride = null,
  nowMs = Date.now()
}) {
  if (!signatureHeader || !timestampHeader) {
    return { valid: false, reason: 'Faltan cabeceras de autenticación HMAC ZKTeco' };
  }

  const ts = Number(timestampHeader);
  if (!Number.isFinite(ts)) {
    return { valid: false, reason: 'Marca de tiempo inválida en webhook' };
  }

  const nowSec = Math.floor(nowMs / 1000);
  if (Math.abs(nowSec - ts) > replayWindowSeconds) {
    return { valid: false, reason: 'Ventana anti-repetición excedida (solicitud caducada)' };
  }

  const cleanSig = String(signatureHeader).replace(/^sha256=/i, '').trim();
  const expectedSig = signZktecoPayload(rawBody, ts, secretOverride);

  if (!constantTimeEqualHex(cleanSig, expectedSig)) {
    return { valid: false, reason: 'Firma HMAC de Edge Connector ZKTeco inválida' };
  }

  return { valid: true, timestamp: ts };
}
