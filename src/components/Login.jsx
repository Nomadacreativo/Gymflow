import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, UserPlus, LogIn, AlertCircle, CheckCircle2, Dumbbell, ShieldCheck, KeyRound, ExternalLink } from 'lucide-react';

export default function Login({ onCancel }) {
  const { signIn, signUp, signInWithOAuth } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [registering, setRegistering] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);

  async function handleOAuthLogin() {
    setMessage('');
    setOauthLoading(true);
    try {
      await signInWithOAuth();
    } catch (err) {
      setIsSuccess(false);
      setMessage(err.message || 'Error al inicializar OAuth 2.1 PKCE');
      setOauthLoading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setSubmitting(true);

    try {
      const redirectUrl = typeof window !== 'undefined' && window.location.origin
        ? `${window.location.origin}/auth/callback`
        : 'http://localhost:5173/auth/callback';

      const { error } = registering
        ? await signUp(email, password, {}, redirectUrl)
        : await signIn(email, password);

      if (error) {
        setIsSuccess(false);
        setMessage(error.message || 'Error al procesar la solicitud');
        setSubmitting(false);
        return;
      }

      setIsSuccess(true);
      setMessage(
        registering
          ? '¡Cuenta creada! Se ha enviado un correo con el enlace de confirmación para validar tu acceso.'
          : 'Sesión iniciada correctamente en Supabase.'
      );
    } catch (err) {
      setIsSuccess(false);
      setMessage(err.message || 'Error de conexión con Supabase');
    } finally {
      setSubmitting(false);
    }
  }

  // Pre-fill demo credentials for easy testing
  const handleQuickFill = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="w-full max-w-md mx-auto bg-[#1a0046] border border-[#35007f] rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
      {/* Decorative Glow */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#c3f400]/20 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="text-center mb-6 space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#c3f400]/10 border border-[#c3f400]/30 text-[#c3f400] mb-1">
          {registering ? <UserPlus className="w-6 h-6" /> : <LogIn className="w-6 h-6" />}
        </div>
        <h2 className="text-2xl font-audiowide text-white tracking-wide">
          {registering ? 'REGISTRO DE SOCIO' : 'ACCESO GYMFLOW'}
        </h2>
        <p className="text-xs text-[#c4c9ac]">
          Autenticación segura con <span className="text-[#c3f400] font-semibold">Supabase Auth & RLS</span>
        </p>
      </div>

      {/* Mode Switcher Pills */}
      <div className="flex bg-[#140039] p-1 rounded-2xl border border-[#35007f] mb-6">
        <button
          type="button"
          onClick={() => { setRegistering(false); setMessage(''); }}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            !registering 
              ? 'bg-[#24005b] text-white shadow-sm' 
              : 'text-[#c4c9ac] hover:text-white'
          }`}
        >
          Iniciar Sesión
        </button>
        <button
          type="button"
          onClick={() => { setRegistering(true); setMessage(''); }}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            registering 
              ? 'bg-[#24005b] text-white shadow-sm' 
              : 'text-[#c4c9ac] hover:text-white'
          }`}
        >
          Crear Cuenta
        </button>
      </div>

      {/* Botón de Acceso OAuth 2.1 / OpenID Connect (PKCE) */}
      <div className="mb-6">
        <button
          type="button"
          disabled={oauthLoading}
          onClick={handleOAuthLogin}
          className="w-full bg-[#24005b] hover:bg-[#35007f] border border-[#c3f400]/40 hover:border-[#c3f400] text-white font-bold py-3.5 px-4 rounded-2xl text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-2 group shadow-lg"
        >
          <KeyRound className="w-4 h-4 text-[#c3f400] group-hover:rotate-12 transition-transform" />
          <span>{oauthLoading ? 'Conectando con OAuth 2.1...' : 'Continuar con Supabase OAuth (PKCE)'}</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#c4c9ac] ml-1 opacity-70 group-hover:opacity-100" />
        </button>
        <p className="text-[11px] text-[#8e9379] text-center mt-1.5">
          Flujo Authorization Code con PKCE • Scopes: openid, email, profile
        </p>

        <div className="flex items-center my-4">
          <div className="flex-1 border-t border-[#35007f]"></div>
          <span className="px-3 text-[11px] text-[#8e9379] uppercase tracking-wider font-semibold">
            O mediante credenciales
          </span>
          <div className="flex-1 border-t border-[#35007f]"></div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#c4c9ac] mb-1">
            Correo Electrónico
          </label>
          <div className="relative">
            <Mail className="w-5 h-5 text-[#8e9379] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              placeholder="socio@gymflow.io"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="w-full bg-[#140039] text-white pl-11 pr-4 py-3 rounded-xl border border-[#35007f] focus:border-[#c3f400] focus:outline-none focus:ring-1 focus:ring-[#c3f400] text-sm transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#c4c9ac] mb-1">
            Contraseña
          </label>
          <div className="relative">
            <Lock className="w-5 h-5 text-[#8e9379] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={6}
              className="w-full bg-[#140039] text-white pl-11 pr-4 py-3 rounded-xl border border-[#35007f] focus:border-[#c3f400] focus:outline-none focus:ring-1 focus:ring-[#c3f400] text-sm transition-colors"
            />
          </div>
          <span className="text-[11px] text-[#8e9379] mt-1 block">
            Mínimo 6 caracteres
          </span>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-[#c3f400] hover:bg-[#abd600] text-[#140039] font-black py-3.5 px-4 rounded-full text-sm uppercase tracking-wider transition-all shadow-glow-lime active:scale-98 disabled:opacity-50 flex items-center justify-center space-x-2 mt-2"
        >
          {submitting ? (
            <span>Conectando...</span>
          ) : registering ? (
            <>
              <UserPlus className="w-4 h-4" />
              <span>Registrar Cuenta</span>
            </>
          ) : (
            <>
              <LogIn className="w-4 h-4" />
              <span>Iniciar Sesión</span>
            </>
          )}
        </button>

        {/* Feedback Message */}
        {message && (
          <div
            className={`p-3.5 rounded-2xl text-xs font-medium flex items-start space-x-2 border transition-all ${
              isSuccess
                ? 'bg-green-950/70 border-green-500/50 text-green-300'
                : 'bg-red-950/70 border-red-500/50 text-red-200'
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-green-400 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
            )}
            <span>{message}</span>
          </div>
        )}

        {/* Quick fill demo credentials */}
        <div className="pt-3 border-t border-white/10">
          <div className="text-[11px] text-[#8e9379] text-center mb-2">
            Autocompletar credencial de prueba:
          </div>
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => handleQuickFill('carlos.silva@gymflow.io', 'GymFlow2026!')}
              className="text-[11px] px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[#c4c9ac] border border-white/10"
            >
              carlos.silva@gymflow.io
            </button>
          </div>
        </div>

        {onCancel && (
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="text-xs text-[#c4c9ac] hover:text-white underline"
            >
              Cerrar formulario
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
