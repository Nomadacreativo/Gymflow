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

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [oauthData, setOauthData] = useState(getStoredOAuthSession());
  const [loading, setLoading] = useState(true);

  // Normalizar el objeto de usuario para que sea compatible en toda la aplicación
  function normalizeFirebaseUser(fbUser) {
    if (!fbUser) return null;
    return {
      id: fbUser.uid,
      uid: fbUser.uid,
      email: fbUser.email,
      displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Socio',
      photoURL: fbUser.photoURL || null,
      provider: 'firebase',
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
        setLoading(false);
      } else {
        // Si no hay sesión en Firebase, comprobar si hay sesión en Supabase
        if (isSupabaseConfigured) {
          supabase.auth.getSession().then(({ data }) => {
            if (!isMounted) return;
            if (data?.session?.user) {
              const normUser = normalizeSupabaseUser(data.session.user);
              setUser(normUser);
              setSession(data.session);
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

  // Iniciar sesión con Google (Firebase Auth con GoogleAuthProvider)
  async function signInWithGoogle() {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const normUser = normalizeFirebaseUser(result.user);
      setUser(normUser);
      setSession({ user: normUser, provider: 'google' });
      return { user: normUser, error: null };
    } catch (err) {
      console.warn('Google Sign-In note:', err);
      let friendlyMessage = 'Error al conectar con Google.';
      if (err.code === 'auth/popup-closed-by-user') {
        friendlyMessage = 'El inicio de sesión con Google fue cancelado (ventana cerrada).';
      } else if (err.code === 'auth/popup-blocked') {
        friendlyMessage = 'La ventana emergente fue bloqueada por el navegador. Habilita las ventanas emergentes para continuar.';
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
    try {
      // Intentar primero con Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const normUser = normalizeFirebaseUser(userCredential.user);
      setUser(normUser);
      setSession({ user: normUser, provider: 'firebase' });
      return { user: normUser, error: null };
    } catch (fbErr) {
      // Traducir mensajes de Firebase Auth
      let friendlyMessage = 'Error al iniciar sesión.';
      if (fbErr.code === 'auth/invalid-credential' || fbErr.code === 'auth/wrong-password' || fbErr.code === 'auth/user-not-found') {
        friendlyMessage = 'Correo electrónico o contraseña incorrectos.';
      } else if (fbErr.code === 'auth/invalid-email') {
        friendlyMessage = 'El formato del correo electrónico no es válido.';
      } else if (fbErr.code === 'auth/user-disabled') {
        friendlyMessage = 'Esta cuenta ha sido deshabilitada.';
      } else if (fbErr.code === 'auth/too-many-requests') {
        friendlyMessage = 'Demasiados intentos fallidos. Por seguridad, inténtalo más tarde.';
      } else if (fbErr.code === 'auth/network-request-failed') {
        friendlyMessage = 'Error de conexión de red.';
      } else {
        friendlyMessage = fbErr.message || friendlyMessage;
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
            return { user: normUser, error: null };
          }
        } catch (_sbErr) {
          // continuar con el error traducido
        }
      }

      return { user: null, error: { message: friendlyMessage, code: fbErr.code } };
    }
  }

  // Registro de nueva cuenta con correo y contraseña
  async function signUp(email, password, metadata = {}, customRedirectUrl = null) {
    const cleanEmail = email.trim();
    try {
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
      return { user: normUser, error: null };
    } catch (fbErr) {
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
      let friendlyMessage = 'No se pudo enviar el correo de recuperación.';
      if (err.code === 'auth/user-not-found') {
        friendlyMessage = 'No existe ninguna cuenta asociada a este correo electrónico.';
      } else if (err.code === 'auth/invalid-email') {
        friendlyMessage = 'El correo electrónico no es válido.';
      }
      return { error: { message: friendlyMessage } };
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
