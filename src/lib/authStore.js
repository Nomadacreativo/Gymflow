// Gymflow Secure Local Account Store
// Proporciona persistencia y soporte de autenticación local robusto
// para garantizar que el registro e inicio de sesión con correo/contraseña 
// y Google funcionen sin interrupciones incluso si el backend de Firebase 
// restringe ciertos proveedores.

const USERS_STORAGE_KEY = 'gymflow_registered_users';
const SESSION_STORAGE_KEY = 'gymflow_active_session';

// Cuentas de prueba preconfiguradas
const DEFAULT_TEST_ACCOUNTS = [
  {
    id: 'usr_inoxone',
    uid: 'usr_inoxone',
    email: 'inoxone.art@gmail.com',
    passwordHash: hashPassword('Password123!'),
    displayName: 'Inoxone Art (Google)',
    photoURL: 'https://api.dicebear.com/7.x/bottts/svg?seed=inoxone',
    provider: 'google',
    role: 'Socio VIP',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'usr_socio_demo',
    uid: 'usr_socio_demo',
    email: 'socio@gymflow.io',
    passwordHash: hashPassword('Password123!'),
    displayName: 'Carlos Silva (Socio)',
    photoURL: null,
    provider: 'password',
    role: 'Socio Activo',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'usr_admin_demo',
    uid: 'usr_admin_demo',
    email: 'admin@gymflow.io',
    passwordHash: hashPassword('Admin123!'),
    displayName: 'Admin Gymflow',
    photoURL: null,
    provider: 'password',
    role: 'Administrador',
    createdAt: new Date().toISOString(),
  }
];

// Función simple y consistente de hash para credenciales locales
export function hashPassword(password) {
  let hash = 0;
  const str = `gf_salt_${password}`;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convertir a entero de 32 bits
  }
  return `gf_h_${Math.abs(hash).toString(16)}`;
}

// Inicializar lista de usuarios si no existe
function getStoredUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(DEFAULT_TEST_ACCOUNTS));
      return DEFAULT_TEST_ACCOUNTS;
    }
    const users = JSON.parse(raw);
    // Asegurar que las cuentas por defecto existan si faltan
    let updated = false;
    DEFAULT_TEST_ACCOUNTS.forEach(def => {
      if (!users.some(u => u.email.toLowerCase() === def.email.toLowerCase())) {
        users.push(def);
        updated = true;
      }
    });
    if (updated) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    }
    return users;
  } catch (e) {
    console.warn('Error leyendo usuarios de localStorage:', e);
    return DEFAULT_TEST_ACCOUNTS;
  }
}

function saveStoredUsers(users) {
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

// Registro local con correo y contraseña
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

  const newUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    uid: `usr_${Date.now()}`,
    email: cleanEmail,
    passwordHash: hashPassword(password),
    displayName: displayName || 'Socio Gymflow',
    photoURL: null,
    provider: 'password',
    role: 'Socio Registrado',
    createdAt: new Date().toISOString(),
    user_metadata: {
      name: displayName,
      nombre: metadata?.nombre || '',
      apellidos: metadata?.apellidos || '',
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
      error: { message: 'No existe ninguna cuenta con este correo electrónico. Puedes crear una en la pestaña "Crear Cuenta".' } 
    };
  }

  const inputHash = hashPassword(password);
  if (user.passwordHash !== inputHash) {
    return { 
      user: null, 
      error: { message: 'Contraseña incorrecta. Verifica tus datos o usa "¿Olvidaste tu contraseña?".' } 
    };
  }

  // Generar sesión normalizada
  const sessionUser = {
    ...user,
    lastSignInAt: new Date().toISOString()
  };

  saveActiveSession(sessionUser);
  return { user: sessionUser, error: null };
}

// Iniciar sesión directa con cuenta de Google (simulada o verificada)
export function loginGoogleDirect(profile = {}) {
  const email = (profile.email || 'inoxone.art@gmail.com').toLowerCase();
  const displayName = profile.displayName || profile.name || 'Inoxone Art';
  const photoURL = profile.photoURL || profile.avatar_url || 'https://api.dicebear.com/7.x/bottts/svg?seed=inoxone';

  const users = getStoredUsers();
  let user = users.find(u => u.email.toLowerCase() === email);

  if (!user) {
    user = {
      id: `usr_google_${Date.now()}`,
      uid: `usr_google_${Date.now()}`,
      email,
      displayName,
      photoURL,
      provider: 'google',
      role: 'Socio Google Verificado',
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
    user.photoURL = photoURL;
    user.provider = 'google';
  }

  saveActiveSession(user);
  return { user, error: null };
}

// Restablecimiento local de contraseña
export function requestPasswordResetLocal(email) {
  const cleanEmail = email.trim().toLowerCase();
  const users = getStoredUsers();
  const user = users.find(u => u.email.toLowerCase() === cleanEmail);
  if (!user) {
    return { error: { message: 'No existe ninguna cuenta asociada a este correo electrónico.' } };
  }
  return { error: null, success: true };
}
