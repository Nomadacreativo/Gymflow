const buckets = new Map();
const MAX_BUCKETS = 1000;

function pruneExpiredBuckets(now, windowMs) {
  const cutoff = now - windowMs;
  for (const [key, timestamps] of buckets.entries()) {
    const active = timestamps.filter((ts) => ts > cutoff);
    if (active.length === 0) {
      buckets.delete(key);
    } else {
      buckets.set(key, active);
    }
  }
}

/**
 * Limitador de peticiones en ventana deslizante por usuario para rutas de Gemini
 */
export function checkRateLimit(key, { maxRequests = 10, windowMs = 60_000 } = {}) {
  const now = Date.now();
  if (buckets.size >= MAX_BUCKETS) {
    pruneExpiredBuckets(now, windowMs);
  }

  const cutoff = now - windowMs;
  const timestamps = (buckets.get(key) || []).filter((ts) => ts > cutoff);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, timestamps);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  timestamps.push(now);
  buckets.set(key, timestamps);
  return { allowed: true, remaining: maxRequests - timestamps.length, retryAfterSec: 0 };
}

export function resetRateLimits() {
  buckets.clear();
}
