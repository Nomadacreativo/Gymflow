import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { ROLES, normalizeRole } from './roleConstants';

const AuthContext = createContext(null);

function normalizeSupabaseUser(sbUser) {
  if (!sbUser) return null;
  const role = normalizeRole(sbUser.app_metadata?.role);
  const gymId = sbUser.app_metadata?.gym_id || null;
  return {
    id: sbUser.id,
    email: sbUser.email || '',
    displayName:
      sbUser.user_metadata?.full_name ||
      sbUser.user_metadata?.name ||
      sbUser.email?.split('@')[0] ||
      'Socio',
    photoURL: sbUser.user_metadata?.avatar_url || null,
    role,
    gymId,
    createdAt: sbUser.created_at || null,
    app_metadata: sbUser.app_metadata || {},
    user_metadata: sbUser.user_metadata || {}
  };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        const currentSession = data?.session || null;
        setSession(currentSession);
        setUser(normalizeSupabaseUser(currentSession?.user || null));
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession || null);
      setUser(normalizeSupabaseUser(nextSession?.user || null));
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription?.subscription?.unsubscribe();
    };
  }, []);

  async function signIn(email, password) {
    if (!supabase) {
      return {
        user: null,
        error: { message: 'Configura VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY para iniciar sesión.' }
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });

    if (error) {
      return {
        user: null,
        error: {
          message:
            error.message === 'Invalid login credentials'
              ? 'Correo electrónico o contraseña incorrectos.'
              : error.message
        }
      };
    }

    const normUser = normalizeSupabaseUser(data.user);
    setSession(data.session);
    setUser(normUser);
    return { user: normUser, error: null };
  }

  async function signUp(email, password, metadata = {}) {
    if (!supabase) {
      return {
        user: null,
        error: { message: 'Configura VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY para registrarte.' }
      };
    }

    const fullName =
      metadata?.name ||
      `${metadata?.nombre || ''} ${metadata?.apellidos || ''}`.trim() ||
      email.split('@')[0];

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName,
          nombre: metadata?.nombre || '',
          apellidos: metadata?.apellidos || '',
          phone: metadata?.phone || ''
        }
      }
    });

    if (error) {
      return { user: null, error: { message: error.message || 'No se pudo crear la cuenta.' } };
    }

    const normUser = normalizeSupabaseUser(data.user);
    if (data.session) {
      setSession(data.session);
      setUser(normUser);
    }

    return {
      user: normUser,
      requiresConfirmation: !data.session,
      error: null
    };
  }

  async function signInWithGoogle() {
    if (!supabase) {
      return {
        user: null,
        error: { message: 'Supabase Auth no está configurado en este entorno.' }
      };
    }

    const redirectTo = `${window.location.origin}/auth/callback`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo }
    });

    if (error) {
      return { user: null, error: { message: error.message || 'Error al iniciar sesión con Google.' } };
    }
    return { user: null, error: null };
  }

  async function sendPasswordReset(email) {
    if (!supabase) {
      return { error: { message: 'Supabase Auth no está configurado.' } };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback`
    });
    if (error) {
      return { error: { message: error.message || 'No se pudo enviar el correo de recuperación.' } };
    }
    return { error: null };
  }

  async function signOut() {
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setSession(null);
    setUser(null);
    return { error: null };
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        role: user?.role || ROLES.MEMBER,
        gymId: user?.gymId || null,
        loading,
        isConfigured: isSupabaseConfigured,
        signIn,
        signUp,
        signInWithGoogle,
        sendPasswordReset,
        signOut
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
