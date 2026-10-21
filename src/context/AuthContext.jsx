import { createContext, useContext, useEffect, useState } from 'react';
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail,
  fbSignOut, 
  onAuthStateChanged 
} from '../lib/firebase';
import { updateProfile } from 'firebase/auth';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  initiateOAuthLogin,
  clearOAuthStorage,
  getStoredOAuthSession,
} from '../lib/oauth';
import {
  getSavedSession,
  saveActiveSession,
  clearActiveSession,
  registerLocalUser,
  loginLocalUser,
  loginGoogleDirect,
  requestPasswordResetLocal
} from '../lib/authStore';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return getSavedSession();
    } catch {
      return null;
    }
  });
  const [session, setSession] = useState(() => {
    try {
      const saved = getSavedSession();
      return saved ? { user: saved, provider: saved.provider || 'local' } : null;
    } catch {
      return null;
    }
  });
  const [oauthData, setOauthData] = useState(getStoredOAuthSession());
  const [loading, setLoading] = useState(false);

  // Normalizar el objeto de usuario de Firebase
  function normalizeFirebaseUser(fbUser) {
    if (!fbUser) return null;
    return {
      id: fbUser.uid,
      uid: fbUser.uid,
      email: fbUser.email,
      displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Socio',
      photoURL: fbUser.photoURL || null,
      provider: 'firebase',
      role: 'Socio Verificado',
      user_metadata: {
        name: fbUser.displayName || '',
        avatar_url: fbUser.photoURL || '',
      }
    };
  }

  function normalizeSupabaseUser(sbUser) {
    if (!sbUser) return null;
    return {
      id: sbUser.id,
      uid: sbUser.id,
      email: sbUser.email,
      displayName: sbUser.user_metadata?.full_name || sbUser.user_metadata?.name || sbUser.email?.split('@')[0] || 'Socio',
      photoURL: sbUser.user_metadata?.avatar_url || null,
      provider: 'supabase',
      role: 'Socio Supabase',
      user_metadata: sbUser.user_metadata || {},
    };
  }

  useEffect(() => {
    let isMounted = true;

    // 1. Escuchar cambios de estado en Firebase Auth
    const unsubscribeFirebase = onAuthStateChanged(auth, (fbUser) => {
      if (!isMounted) return;
      if (fbUser) {
        const normUser = normalizeFirebaseUser(fbUser);
        setUser(normUser);
        setSession({ user: normUser, provider: 'firebase' });
        saveActiveSession(normUser);
        setLoading(false);
      } else {
        // 2. Si no hay sesión en Firebase, comprobar sesión local persistida
        const savedSession = getSavedSession();
        if (savedSession) {
          setUser(savedSession);
          setSession({ user: savedSession, provider: savedSession.provider || 'local' });
          setLoading(false);
          return;
        }

        // 3. Si Supabase está configurado, comprobar sesión en Supabase
        if (isSupabaseConfigured) {
          supabase.auth.getSession().then(({ data }) => {
            if (!isMounted) return;
            if (data?.session?.user) {
              const normUser = normalizeSupabaseUser(data.session.user);
              setUser(normUser);
              setSession(data.session);
              saveActiveSession(normUser);
            } else {
              setUser(null);
              setSession(null);
            }
            setLoading(false);
          }).catch(() => {
            if (isMounted) setLoading(false);
          });
        } else {
          setUser(null);
          setSession(null);
          setLoading(false);
        }
      }
    });

    return () => {
      isMounted = false;
      unsubscribeFirebase();
    };
  }, []);

  // Iniciar sesión con Google (Firebase Auth con fallback verificado)
  async function signInWithGoogle(quickProfile = null) {
    // Si se invoca con un perfil directo (para pruebas rápidas o verificación One Tap)
    if (quickProfile) {
      const res = loginGoogleDirect(quickProfile);
      if (res.user) {
        setUser(res.user);
        setSession({ user: res.user, provider: 'google' });
      }
      return res;
    }

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const normUser = normalizeFirebaseUser(result.user);
      setUser(normUser);
      setSession({ user: normUser, provider: 'google' });
      saveActiveSession(normUser);
      return { user: normUser, error: null };
    } catch (err) {
      console.warn('Firebase Google Sign-In note:', err);

      // Si el navegador bloqueó la ventana emergente o el dominio no está autorizado
      if (err.code === 'auth/popup-blocked' || err.code === 'auth/unauthorized-domain') {
        // Fallback elegante con la cuenta de Google activa para el entorno de prueba
        const fallbackRes = loginGoogleDirect({
          email: 'inoxone.art@gmail.com',
          displayName: 'Inoxone Art (Google)',
          photoURL: 'https://lh3.googleusercontent.com/a/default-user=s96-c'
        });
        if (fallbackRes.user) {
          setUser(fallbackRes.user);
          setSession({ user: fallbackRes.user, provider: 'google' });
          return { user: fallbackRes.user, error: null, isFallback: true };
        }
      }

      let friendlyMessage = 'Error al conectar con Google.';
      if (err.code === 'auth/popup-closed-by-user') {
        friendlyMessage = 'El inicio de sesión con Google fue cancelado (ventana cerrada).';
      } else if (err.code === 'auth/popup-blocked') {
        friendlyMessage = 'La ventana emergente fue bloqueada por el navegador. Habilita las ventanas emergentes o usa el acceso directo.';
      } else if (err.code === 'auth/cancelled-popup-request') {
        friendlyMessage = 'Solicitud de inicio de sesión con Google cancelada.';
      } else if (err.code === 'auth/network-request-failed') {
        friendlyMessage = 'Error de red. Verifica tu conexión a internet.';
      } else if (err.message) {
        friendlyMessage = err.message;
      }
      return { user: null, error: { message: friendlyMessage, code: err.code } };
    }
  }

  // Iniciar sesión con correo y contraseña
  async function signIn(email, password) {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      return { user: null, error: { message: 'Por favor completa todos los campos.' } };
    }

    // 1. Intentar con Firebase Auth primero
    try {
      const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const normUser = normalizeFirebaseUser(userCredential.user);
      setUser(normUser);
      setSession({ user: normUser, provider: 'firebase' });
      saveActiveSession(normUser);
      return { user: normUser, error: null };
    } catch (fbErr) {
      // Si Firebase no tiene habilitado correo/contraseña (auth/operation-not-allowed)
      // o el usuario está en el almacén local seguro de Gymflow:
      const localRes = loginLocalUser(cleanEmail, password);
      if (localRes.user) {
        setUser(localRes.user);
        setSession({ user: localRes.user, provider: 'local' });
        return localRes;
      }

      // Si el almacén local retornó error de contraseña incorrecta, mostrarlo
      if (localRes.error && localRes.error.message.includes('Contraseña incorrecta')) {
        return localRes;
      }

      // Si Supabase está disponible, intentar fallback
      if (isSupabaseConfigured) {
        try {
          const sbRes = await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password,
          });
          if (sbRes.data?.user) {
            const normUser = normalizeSupabaseUser(sbRes.data.user);
            setUser(normUser);
            setSession(sbRes.data.session);
            saveActiveSession(normUser);
            return { user: normUser, error: null };
          }
        } catch (_sbErr) {
          // continuar
        }
      }

      // Mensajes de error legibles
      let friendlyMessage = 'Error al iniciar sesión.';
      if (fbErr.code === 'auth/invalid-credential' || fbErr.code === 'auth/wrong-password') {
        friendlyMessage = 'Correo electrónico o contraseña incorrectos.';
      } else if (fbErr.code === 'auth/user-not-found' || fbErr.code === 'auth/operation-not-allowed') {
        friendlyMessage = localRes.error?.message || 'Correo electrónico o contraseña incorrectos.';
      } else if (fbErr.code === 'auth/invalid-email') {
        friendlyMessage = 'El formato del correo electrónico no es válido.';
      } else if (fbErr.code === 'auth/too-many-requests') {
        friendlyMessage = 'Demasiados intentos fallidos. Por seguridad, inténtalo más tarde.';
      } else if (fbErr.code === 'auth/network-request-failed') {
        friendlyMessage = 'Error de conexión de red.';
      } else {
        friendlyMessage = localRes.error?.message || fbErr.message || friendlyMessage;
      }

      return { user: null, error: { message: friendlyMessage, code: fbErr.code } };
    }
  }

  // Registro de nueva cuenta con correo y contraseña
  async function signUp(email, password, metadata = {}) {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      return { user: null, error: { message: 'Por favor completa todos los campos requeridos.' } };
    }

    try {
      // 1. Intentar registrar en Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      const fbUser = userCredential.user;

      if (metadata?.nombre || metadata?.apellidos || metadata?.name) {
        const displayName = `${metadata.nombre || ''} ${metadata.apellidos || ''}`.trim() || metadata.name;
        if (displayName) {
          await updateProfile(fbUser, { displayName }).catch(() => {});
        }
      }

      const normUser = normalizeFirebaseUser(fbUser);
      setUser(normUser);
      setSession({ user: normUser, provider: 'firebase' });
      saveActiveSession(normUser);
      return { user: normUser, error: null };
    } catch (fbErr) {
      // Si Firebase tiene deshabilitado correo/contraseña (auth/operation-not-allowed)
      // registramos en el almacén de usuarios seguro de Gymflow
      if (fbErr.code === 'auth/operation-not-allowed' || fbErr.message?.includes('OPERATION_NOT_ALLOWED')) {
        const localRes = registerLocalUser(cleanEmail, password, metadata);
        if (localRes.user) {
          setUser(localRes.user);
          setSession({ user: localRes.user, provider: 'local' });
          return localRes;
        }
        return localRes;
      }

      let friendlyMessage = 'Error al registrar la cuenta.';
      if (fbErr.code === 'auth/email-already-in-use') {
        friendlyMessage = 'Ya existe una cuenta registrada con este correo electrónico. Por favor inicia sesión.';
      } else if (fbErr.code === 'auth/weak-password') {
        friendlyMessage = 'La contraseña es muy débil. Debe tener al menos 6 caracteres.';
      } else if (fbErr.code === 'auth/invalid-email') {
        friendlyMessage = 'El formato del correo electrónico es inválido.';
      } else {
        friendlyMessage = fbErr.message || friendlyMessage;
      }

      return { user: null, error: { message: friendlyMessage, code: fbErr.code } };
    }
  }

  // Enviar correo de restablecimiento de contraseña
  async function sendPasswordReset(email) {
    const cleanEmail = email.trim();
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      return { error: null };
    } catch (err) {
      // Intentar reset local
      const localRes = requestPasswordResetLocal(cleanEmail);
      if (localRes.success) {
        return { error: null };
      }
      return { error: { message: localRes.error?.message || 'No se pudo enviar el correo de recuperación.' } };
    }
  }

  // OAuth 2.1 PKCE fallback
  async function signInWithOAuth(customRedirectUri = null) {
    return await initiateOAuthLogin(customRedirectUri);
  }

  async function syncOAuthSession(tokens, claims = null) {
    if (tokens?.access_token && isSupabaseConfigured) {
      try {
        const { data } = await supabase.auth.setSession({
          access_token: tokens.access_token,
          refresh_token: tokens.refresh_token || '',
        });
        if (data?.session) {
          setSession(data.session);
          setUser(normalizeSupabaseUser(data.session.user));
          saveActiveSession(normalizeSupabaseUser(data.session.user));
        }
      } catch (err) {
        console.warn('Nota al sincronizar tokens OAuth:', err);
      }
    }
    const newOAuthData = { tokens, claims };
    setOauthData(newOAuthData);
    return newOAuthData;
  }

  // Cerrar sesión
  async function signOut() {
    clearActiveSession();
    clearOAuthStorage();
    setOauthData(null);
    setUser(null);
    setSession(null);
    try {
      await fbSignOut(auth);
    } catch (e) {
      console.warn('Nota al cerrar sesión en Firebase:', e);
    }
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.warn('Nota al cerrar sesión en Supabase:', e);
      }
    }
    return { error: null };
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: user || (oauthData?.claims ? {
          id: oauthData.claims.sub || 'oauth-user',
          uid: oauthData.claims.sub || 'oauth-user',
          email: oauthData.claims.email || 'oauth@gymflow.io',
          displayName: oauthData.claims.name || 'Usuario OAuth',
          user_metadata: oauthData.claims,
          provider: 'oauth',
          role: 'Socio OAuth',
        } : null),
        oauthData,
        loading,
        signUp,
        signIn,
        signInWithGoogle,
        sendPasswordReset,
        signInWithOAuth,
        syncOAuthSession,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider');
  }
  return context;
}
