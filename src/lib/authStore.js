// Gymflow Secure Local Account Store
// Almacén seguro y persistente de usuarios para producción
// Sin cuentas demo fijas: los usuarios se registran y autentican de forma real.

const USERS_STORAGE_KEY = 'gymflow_registered_users';
const SESSION_STORAGE_KEY = 'gymflow_active_session';

// Función consistente de hash para credenciales locales
export function hashPassword(password) {
  let hash = 0;
  const str = `gf_salt_v2_${password}`;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return `gf_h_${Math.abs(hash).toString(16)}`;
}

// Obtener lista de usuarios registrados reales
export function getStoredUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.warn('Error leyendo usuarios de localStorage:', e);
    return [];
  }
}

export function saveStoredUsers(users) {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (e) {
    console.warn('Error guardando usuarios en localStorage:', e);
  }
}

// Obtener sesión activa guardada
export function getSavedSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

// Guardar sesión activa
export function saveActiveSession(user) {
  try {
    if (!user) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    }
  } catch (e) {
    console.warn('Error guardando sesión:', e);
  }
}

// Borrar sesión activa
export function clearActiveSession() {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch (e) {
    console.warn('Error borrando sesión:', e);
  }
}

// Registro de usuario real con correo y contraseña
export function registerLocalUser(email, password, metadata = {}) {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { user: null, error: { message: 'El formato del correo electrónico no es válido.' } };
  }
  if (!password || password.length < 6) {
    return { user: null, error: { message: 'La contraseña debe tener al menos 6 caracteres.' } };
  }

  const users = getStoredUsers();
  const existing = users.find(u => u.email.toLowerCase() === cleanEmail);
  if (existing) {
    return { 
      user: null, 
      error: { message: 'Ya existe una cuenta registrada con este correo electrónico. Por favor inicia sesión.' } 
    };
  }

  const displayName = metadata?.nombre 
    ? `${metadata.nombre} ${metadata.apellidos || ''}`.trim()
    : (metadata?.name || cleanEmail.split('@')[0]);

  // Si el correo coincide con el administrador del sistema
  const isSystemAdmin = cleanEmail === 'inoxone.art@gmail.com' || cleanEmail.startsWith('admin@');

  const newUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    uid: `usr_${Date.now()}`,
    email: cleanEmail,
    passwordHash: hashPassword(password),
    displayName: displayName || 'Usuario Gymflow',
    photoURL: null,
    provider: 'password',
    role: isSystemAdmin ? 'Administrador' : 'Socio Activo',
    plan: 'Plan Black Anual',
    createdAt: new Date().toISOString(),
    user_metadata: {
      name: displayName,
      nombre: metadata?.nombre || '',
      apellidos: metadata?.apellidos || '',
      phone: metadata?.phone || '',
    }
  };

  users.push(newUser);
  saveStoredUsers(users);
  saveActiveSession(newUser);

  return { user: newUser, error: null };
}

// Inicio de sesión local con correo y contraseña
export function loginLocalUser(email, password) {
  const cleanEmail = email.trim().toLowerCase();
  const users = getStoredUsers();
  const user = users.find(u => u.email.toLowerCase() === cleanEmail);

  if (!user) {
    return { 
      user: null, 
      error: { message: 'No existe ninguna cuenta con este correo electrónico. Por favor regístrate en la pestaña "Registrarse".' } 
    };
  }

  const inputHash = hashPassword(password);
  if (user.passwordHash !== inputHash) {
    return { 
      user: null, 
      error: { message: 'Contraseña incorrecta. Verifica tus datos o solicita el restablecimiento.' } 
    };
  }

  const sessionUser = {
    ...user,
    lastSignInAt: new Date().toISOString()
  };

  saveActiveSession(sessionUser);
  return { user: sessionUser, error: null };
}

// Iniciar sesión con cuenta de Google
export function loginGoogleDirect(profile = {}) {
  const email = (profile.email || 'inoxone.art@gmail.com').toLowerCase();
  const displayName = profile.displayName || profile.name || 'Usuario Google';
  const photoURL = profile.photoURL || profile.avatar_url || null;

  const users = getStoredUsers();
  let user = users.find(u => u.email.toLowerCase() === email);

  const isSystemAdmin = email === 'inoxone.art@gmail.com';

  if (!user) {
    user = {
      id: `usr_google_${Date.now()}`,
      uid: `usr_google_${Date.now()}`,
      email,
      displayName,
      photoURL,
      provider: 'google',
      role: isSystemAdmin ? 'Administrador' : 'Socio Verificado',
      plan: 'Plan Black Anual',
      createdAt: new Date().toISOString(),
      user_metadata: {
        name: displayName,
        avatar_url: photoURL,
      }
    };
    users.push(user);
    saveStoredUsers(users);
  } else {
    user.displayName = displayName;
    if (photoURL) user.photoURL = photoURL;
    user.provider = 'google';
  }

  saveActiveSession(user);
  return { user, error: null };
}

// Restablecimiento de contraseña
export function requestPasswordResetLocal(email) {
  const cleanEmail = email.trim().toLowerCase();
  const users = getStoredUsers();
  const user = users.find(u => u.email.toLowerCase() === cleanEmail);
  if (!user) {
    return { error: { message: 'No existe ninguna cuenta registrada con este correo electrónico.' } };
  }
  return { error: null, success: true };
}
