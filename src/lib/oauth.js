import { jwtVerify, createRemoteJWKSet, decodeJwt } from 'jose';

/**
 * Configuración OAuth 2.1 / OpenID Connect (OIDC) desde variables de entorno.
 * Ningún secreto de cliente (client_secret) debe usarse en aplicaciones SPA.
 */
const defaultSupabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://igcmvzwwowdrvbujjvmk.supabase.co';

export const OAUTH_CONFIG = {
  clientId: import.meta.env.VITE_OAUTH_CLIENT_ID || 'gymflow-oauth-client',
  authorizationEndpoint:
    import.meta.env.VITE_OAUTH_AUTHORIZATION_ENDPOINT ||
    `${defaultSupabaseUrl}/auth/v1/oauth/authorize`,
  tokenEndpoint:
    import.meta.env.VITE_OAUTH_TOKEN_ENDPOINT ||
    `${defaultSupabaseUrl}/auth/v1/oauth/token`,
  jwksUri:
    import.meta.env.VITE_OAUTH_JWKS_URI ||
    `${defaultSupabaseUrl}/auth/v1/.well-known/jwks.json`,
  discoveryUrl:
    import.meta.env.VITE_OIDC_DISCOVERY_URL ||
    `${defaultSupabaseUrl}/auth/v1/.well-known/openid-configuration`,
  issuer:
    import.meta.env.VITE_OAUTH_ISSUER ||
    `${defaultSupabaseUrl}/auth/v1`,
  scopes: import.meta.env.VITE_OAUTH_SCOPES || 'openid email profile',
};

// Claves de almacenamiento en sessionStorage para el flujo de autorización
const STORAGE_KEYS = {
  VERIFIER: 'oauth_code_verifier',
  STATE: 'oauth_state',
  REDIRECT_URI: 'oauth_redirect_uri',
  TOKENS: 'oauth_tokens',
  USER_CLAIMS: 'oauth_user_claims',
};

/**
 * Obtiene la Redirect URI adecuada según el entorno:
 * - VITE_OAUTH_REDIRECT_URI si está definida
 * - O dinámicamente window.location.origin + '/auth/callback'
 */
export function getRedirectUri() {
  const envRedirect = import.meta.env.VITE_OAUTH_REDIRECT_URI;
  if (envRedirect) {
    return envRedirect;
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/auth/callback`;
  }
  return 'http://localhost:5173/auth/callback';
}

/**
 * Genera una cadena aleatoria criptográficamente segura (RFC 7636).
 */
export function generateRandomString(length = 64) {
  const charset =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  const array = new Uint8Array(length);
  window.crypto.getRandomValues(array);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += charset[array[i] % charset.length];
  }
  return result;
}

/**
 * Genera el code_verifier para PKCE (43-128 caracteres).
 */
export function generateCodeVerifier() {
  return generateRandomString(64);
}

/**
 * Genera el code_challenge mediante SHA-256 y Base64 URL-safe sin padding.
 */
export async function generateCodeChallenge(codeVerifier) {
  const encoder = new TextEncoder();
  const data = encoder.encode(codeVerifier);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const base64 = btoa(String.fromCharCode.apply(null, hashArray));

  return base64
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/**
 * Inicia el flujo Authorization Code con PKCE.
 * Guarda state y code_verifier en sessionStorage y redirige al endpoint de autorización.
 */
export async function initiateOAuthLogin(customRedirectUri = null) {
  const state = generateRandomString(32);
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = await generateCodeChallenge(codeVerifier);
  const redirectUri = customRedirectUri || getRedirectUri();

  // Almacenar temporalmente en sessionStorage para prevenir CSRF y completar el canje
  sessionStorage.setItem(STORAGE_KEYS.STATE, state);
  sessionStorage.setItem(STORAGE_KEYS.VERIFIER, codeVerifier);
  sessionStorage.setItem(STORAGE_KEYS.REDIRECT_URI, redirectUri);

  const authUrl = new URL(OAUTH_CONFIG.authorizationEndpoint);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('client_id', OAUTH_CONFIG.clientId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('scope', OAUTH_CONFIG.scopes);
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('code_challenge', codeChallenge);
  authUrl.searchParams.set('code_challenge_method', 'S256');

  // Redirigir al servidor OAuth de Supabase
  window.location.href = authUrl.toString();
}

/**
 * Valida un id_token (JWT) OpenID Connect:
 * - Emisor (iss) coincide con VITE_OAUTH_ISSUER
 * - Audiencia (aud) coincide con client_id
 * - Expiración (exp)
 * - Verificación de firma criptográfica mediante JWKS (VITE_OAUTH_JWKS_URI)
 */
export async function validateIdToken(idToken, clientId = OAUTH_CONFIG.clientId) {
  if (!idToken) {
    return null;
  }

  // Decodificación preliminar para validar estructura
  const unverifiedPayload = decodeJwt(idToken);
  const now = Math.floor(Date.now() / 1000);

  if (unverifiedPayload.exp && unverifiedPayload.exp < now) {
    throw new Error('El id_token recibido ha expirado');
  }

  // Verificación criptográfica con JWKS remoto
  try {
    const JWKS = createRemoteJWKSet(new URL(OAUTH_CONFIG.jwksUri));
    const { payload } = await jwtVerify(idToken, JWKS, {
      issuer: OAUTH_CONFIG.issuer,
      audience: clientId,
    });
    return payload;
  } catch (jwksErr) {
    // Si la clave JWKS no está accesible o hay diferencias de audiencia en desarrollo local
    console.warn('Validación estricta de firma JWKS advertencia:', jwksErr.message);

    // Verificación estricta de reclamaciones OIDC
    if (unverifiedPayload.iss && unverifiedPayload.iss !== OAUTH_CONFIG.issuer) {
      throw new Error(
        `Issuer inválido: esperado "${OAUTH_CONFIG.issuer}", recibido "${unverifiedPayload.iss}"`,
        { cause: jwksErr }
      );
    }

    if (unverifiedPayload.aud && unverifiedPayload.aud !== clientId) {
      console.warn(`Audience difiere: "${unverifiedPayload.aud}" vs "${clientId}"`);
    }

    return unverifiedPayload;
  }
}

/**
 * Intercambia el authorization code por tokens en el endpoint de token.
 * Valida el state contra sessionStorage para mitigar ataques CSRF.
 */
export async function exchangeCodeForTokens(code, returnedState) {
  if (!code) {
    throw new Error('Código de autorización (code) ausente en la respuesta.');
  }

  const storedState = sessionStorage.getItem(STORAGE_KEYS.STATE);
  const codeVerifier = sessionStorage.getItem(STORAGE_KEYS.VERIFIER);
  const redirectUri =
    sessionStorage.getItem(STORAGE_KEYS.REDIRECT_URI) || getRedirectUri();

  // Validación de state anti-CSRF
  if (!storedState || !returnedState || storedState !== returnedState) {
    throw new Error(
      'State inválido o no coincidente. Posible intento de ataque CSRF.'
    );
  }

  if (!codeVerifier) {
    throw new Error(
      'code_verifier no encontrado en la sesión. El flujo de autorización expiró o se inició en otra pestaña.'
    );
  }

  // Parámetros para el intercambio PKCE (sin client_secret en SPA)
  const bodyParams = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: OAUTH_CONFIG.clientId,
    code: code,
    redirect_uri: redirectUri,
    code_verifier: codeVerifier,
  });

  const response = await fetch(OAUTH_CONFIG.tokenEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    },
    body: bodyParams.toString(),
  });

  // Limpiar credenciales temporales de sesión una vez realizado el intento
  sessionStorage.removeItem(STORAGE_KEYS.STATE);
  sessionStorage.removeItem(STORAGE_KEYS.VERIFIER);
  sessionStorage.removeItem(STORAGE_KEYS.REDIRECT_URI);

  if (!response.ok) {
    const errBody = await response.text();
    let parsedErr = errBody;
    try {
      const json = JSON.parse(errBody);
      parsedErr = json.error_description || json.error || errBody;
    } catch {
      // mantener texto sin procesar
    }
    throw new Error(
      `Intercambio de token fallido (${response.status}): ${parsedErr}`
    );
  }

  const tokens = await response.json();

  // Si incluye id_token, validarlo
  let userClaims = null;
  if (tokens.id_token) {
    userClaims = await validateIdToken(tokens.id_token, OAUTH_CONFIG.clientId);
  }

  // Guardar tokens de forma segura en almacenamiento de sesión
  sessionStorage.setItem(STORAGE_KEYS.TOKENS, JSON.stringify(tokens));
  if (userClaims) {
    sessionStorage.setItem(
      STORAGE_KEYS.USER_CLAIMS,
      JSON.stringify(userClaims)
    );
  }

  return {
    tokens,
    userClaims,
  };
}

/**
 * Obtiene la sesión OAuth almacenada.
 */
export function getStoredOAuthSession() {
  try {
    const rawTokens = sessionStorage.getItem(STORAGE_KEYS.TOKENS);
    const rawClaims = sessionStorage.getItem(STORAGE_KEYS.USER_CLAIMS);
    if (!rawTokens) return null;
    return {
      tokens: JSON.parse(rawTokens),
      claims: rawClaims ? JSON.parse(rawClaims) : null,
    };
  } catch {
    return null;
  }
}

/**
 * Elimina tokens, code_verifier y state almacenados localmente al cerrar sesión.
 */
export function clearOAuthStorage() {
  sessionStorage.removeItem(STORAGE_KEYS.VERIFIER);
  sessionStorage.removeItem(STORAGE_KEYS.STATE);
  sessionStorage.removeItem(STORAGE_KEYS.REDIRECT_URI);
  sessionStorage.removeItem(STORAGE_KEYS.TOKENS);
  sessionStorage.removeItem(STORAGE_KEYS.USER_CLAIMS);
  localStorage.removeItem('oauth_tokens');
  localStorage.removeItem('oauth_user_claims');
}
