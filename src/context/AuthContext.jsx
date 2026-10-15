import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import {
  initiateOAuthLogin,
  clearOAuthStorage,
  getStoredOAuthSession,
} from '../lib/oauth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [oauthData, setOauthData] = useState(getStoredOAuthSession())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    async function loadSession() {
      try {
        const res = await supabase.auth.getSession()
        const existingSession = res?.data?.session ?? null

        if (mounted) {
          setSession(existingSession)
          setUser(existingSession?.user ?? null)
          setOauthData(getStoredOAuthSession())
          setLoading(false)
        }
      } catch (err) {
        console.warn('Sesión previa no disponible:', err)
        if (mounted) {
          setLoading(false)
        }
      }
    }

    loadSession()

    let unsubscribe = null
    try {
      const authListener = supabase.auth.onAuthStateChange((_event, nextSession) => {
        setSession(nextSession)
        setUser(nextSession?.user ?? null)
        setLoading(false)
      })
      unsubscribe = authListener?.data?.subscription?.unsubscribe
    } catch (e) {
      console.warn('onAuthStateChange listener fallback:', e)
    }

    return () => {
      mounted = false
      if (typeof unsubscribe === 'function') {
        unsubscribe()
      }
    }
  }, [])

  async function signUp(email, password, metadata = {}, customRedirectUrl = null) {
    const origin = typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'http://localhost:5173';
    const redirectUrl = customRedirectUrl || `${origin}/auth/callback`;

    return await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
        emailRedirectTo: redirectUrl,
      },
    })
  }

  async function signIn(email, password) {
    return await supabase.auth.signInWithPassword({
      email,
      password,
    })
  }

  async function signInWithOAuth(customRedirectUri = null) {
    return await initiateOAuthLogin(customRedirectUri)
  }

  async function syncOAuthSession(tokens, claims = null) {
    // Si los tokens recibidos son compatibles con Supabase
    if (tokens?.access_token) {
      try {
        const { data, error } = await supabase.auth.setSession({
          access_token: tokens.access_token,
          refresh_token: tokens.refresh_token || '',
        })
        if (!error && data?.session) {
          setSession(data.session)
          setUser(data.session.user)
        }
      } catch (err) {
        console.warn('Advertencia al sincronizar sesión Supabase con tokens OAuth:', err)
      }
    }

    const newOAuthData = { tokens, claims }
    setOauthData(newOAuthData)
    return newOAuthData
  }

  async function signOut() {
    clearOAuthStorage()
    setOauthData(null)
    return await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: user || (oauthData?.claims ? {
          id: oauthData.claims.sub || 'oauth-user',
          email: oauthData.claims.email || 'oauth@gymflow.io',
          user_metadata: oauthData.claims,
        } : null),
        oauthData,
        loading,
        signUp,
        signIn,
        signInWithOAuth,
        syncOAuthSession,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider')
  }
  return context
}
