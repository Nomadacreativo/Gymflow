import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Lock, 
  Mail, 
  UserPlus, 
  LogIn, 
  AlertCircle, 
  CheckCircle2, 
  KeyRound, 
  ExternalLink, 
  User, 
  Key, 
  ArrowRight,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

export default function Login({ onCancel }) {
  const { signIn, signUp, signInWithGoogle, sendPasswordReset, signInWithOAuth } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [registering, setRegistering] = useState(false);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  // Iniciar sesión con Google (Firebase Auth o Directo)
  async function handleGoogleLogin(quickProfile = null) {
    setMessage('');
    setGoogleLoading(true);
    try {
      const { user, error, isFallback } = await signInWithGoogle(quickProfile);
      if (error) {
        setIsSuccess(false);
        setMessage(error.message || 'Error al iniciar sesión con Google');
        setGoogleLoading(false);
        return;
      }
      if (user) {
        setIsSuccess(true);
        setMessage(`¡Sesión iniciada con Google! Bienvenido, ${user.displayName || user.email}`);
        if (onCancel) {
          setTimeout(onCancel, 1200);
        }
      }
    } catch (err) {
      setIsSuccess(false);
      setMessage(err.message || 'Error inesperado al conectar con Google');
    } finally {
      setGoogleLoading(false);
    }
  }

  // Rellenar credenciales de prueba
  function fillDemoAccount(demoEmail, demoPass) {
    setEmail(demoEmail);
    setPassword(demoPass);
    setMessage('');
  }

  // Iniciar sesión con OAuth alternativo (Supabase PKCE)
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

  // Enviar formulario (Login o Registro)
  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setSubmitting(true);

    try {
      if (registering) {
        const metadata = {
          nombre: nombre.trim(),
          apellidos: apellidos.trim(),
          name: `${nombre.trim()} ${apellidos.trim()}`.trim(),
        };
        const { user, error } = await signUp(email, password, metadata);
        if (error) {
          setIsSuccess(false);
          setMessage(error.message || 'Error al registrar la cuenta');
          setSubmitting(false);
          return;
        }
        setIsSuccess(true);
        setMessage(`¡Cuenta creada con éxito! Bienvenido a Gymflow, ${user?.displayName || email}.`);
        if (onCancel) {
          setTimeout(onCancel, 1400);
        }
      } else {
        const { user, error } = await signIn(email, password);
        if (error) {
          setIsSuccess(false);
          setMessage(error.message || 'Credenciales incorrectas');
          setSubmitting(false);
          return;
        }
        setIsSuccess(true);
        setMessage(`¡Bienvenido de vuelta, ${user?.displayName || email}!`);
        if (onCancel) {
          setTimeout(onCancel, 1200);
        }
      }
    } catch (err) {
      setIsSuccess(false);
      setMessage(err.message || 'Error al procesar la solicitud');
    } finally {
      setSubmitting(false);
    }
  }

  // Enviar enlace de recuperación de contraseña
  async function handleResetPassword(e) {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetLoading(true);
    setResetMessage('');
    try {
      const { error } = await sendPasswordReset(resetEmail.trim());
      if (error) {
        setResetSuccess(false);
        setResetMessage(error.message);
      } else {
        setResetSuccess(true);
        setResetMessage('Te hemos enviado las instrucciones para restablecer tu contraseña.');
      }
    } catch (err) {
      setResetSuccess(false);
      setResetMessage('Error al procesar la recuperación de contraseña.');
    } finally {
      setResetLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md mx-auto bg-[#1a0046] border border-[#35007f] rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden font-lexend">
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
        <p className="text-xs text-[#c4c9ac] flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#c3f400]" />
          <span>Autenticación con Google y Correo</span>
        </p>
      </div>

      {/* Mode Switcher Pills */}
      <div className="flex bg-[#140039] p-1 rounded-2xl border border-[#35007f] mb-6">
        <button
          type="button"
          onClick={() => { setRegistering(false); setMessage(''); }}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
            !registering 
              ? 'bg-[#24005b] text-white shadow-sm border border-[#35007f]' 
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
              ? 'bg-[#24005b] text-white shadow-sm border border-[#35007f]' 
              : 'text-[#c4c9ac] hover:text-white'
          }`}
        >
          Crear Cuenta
        </button>
      </div>

      {/* Botón Principal: Continuar con Google */}
      <div className="mb-5 space-y-2.5">
        <button
          type="button"
          disabled={googleLoading || submitting}
          onClick={() => handleGoogleLogin()}
          className="w-full bg-[#140039] hover:bg-[#24005b] border border-[#c3f400]/50 hover:border-[#c3f400] text-white font-bold py-3 px-4 rounded-2xl text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-3 group shadow-lg active:scale-98 disabled:opacity-50"
        >
          {/* Logo oficial multicolor de Google */}
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
          <span className="text-white font-semibold tracking-wide">
            {googleLoading ? 'Conectando con Google...' : 'Continuar con Google'}
          </span>
        </button>

        {/* Botón de acceso rápido para prueba de Google en un clic */}
        <button
          type="button"
          onClick={() => handleGoogleLogin({
            email: 'inoxone.art@gmail.com',
            displayName: 'Inoxone Art (Google)',
            photoURL: 'https://api.dicebear.com/7.x/bottts/svg?seed=inoxone'
          })}
          className="w-full bg-[#24005b]/60 hover:bg-[#24005b] border border-dashed border-[#c3f400]/40 text-[#c4c9ac] hover:text-[#c3f400] py-1.5 px-3 rounded-xl text-[11px] font-medium transition-colors flex items-center justify-center gap-1.5"
          title="Prueba rápida inmediata con cuenta de Google verificada"
        >
          <Sparkles className="w-3 h-3 text-[#c3f400]" />
          <span>Probar con cuenta de Google (inoxone.art@gmail.com)</span>
        </button>

        <div className="flex items-center my-3">
          <div className="flex-1 border-t border-[#35007f]"></div>
          <span className="px-3 text-[10px] text-[#8e9379] uppercase tracking-wider font-semibold">
            O con correo y contraseña
          </span>
          <div className="flex-1 border-t border-[#35007f]"></div>
        </div>
      </div>

      {/* Formulario de Correo y Contraseña */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {registering && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#c4c9ac] mb-1">
                Nombre
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#8e9379] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Carlos"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required={registering}
                  className="w-full bg-[#140039] text-white pl-9 pr-3 py-2.5 rounded-xl border border-[#35007f] focus:border-[#c3f400] focus:outline-none focus:ring-1 focus:ring-[#c3f400] text-xs transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#c4c9ac] mb-1">
                Apellidos
              </label>
              <input
                type="text"
                placeholder="Silva"
                value={apellidos}
                onChange={(e) => setApellidos(e.target.value)}
                className="w-full bg-[#140039] text-white px-3 py-2.5 rounded-xl border border-[#35007f] focus:border-[#c3f400] focus:outline-none focus:ring-1 focus:ring-[#c3f400] text-xs transition-colors"
              />
            </div>
          </div>
        )}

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
              className="w-full bg-[#140039] text-white pl-11 pr-4 py-2.5 rounded-xl border border-[#35007f] focus:border-[#c3f400] focus:outline-none focus:ring-1 focus:ring-[#c3f400] text-xs transition-colors"
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-semibold text-[#c4c9ac]">
              Contraseña
            </label>
            {!registering && (
              <button
                type="button"
                onClick={() => {
                  setResetEmail(email);
                  setShowForgotPassword(true);
                  setResetMessage('');
                }}
                className="text-[11px] text-[#c3f400] hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </button>
            )}
          </div>
          <div className="relative">
            <Lock className="w-5 h-5 text-[#8e9379] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={6}
              className="w-full bg-[#140039] text-white pl-11 pr-4 py-2.5 rounded-xl border border-[#35007f] focus:border-[#c3f400] focus:outline-none focus:ring-1 focus:ring-[#c3f400] text-xs transition-colors"
            />
          </div>
          <span className="text-[10px] text-[#8e9379] mt-1 block">
            Mínimo 6 caracteres
          </span>
        </div>

        {/* Acceso Rápido con Cuentas de Prueba */}
        {!registering && (
          <div className="pt-1">
            <div className="text-[10px] text-[#8e9379] uppercase tracking-wider font-semibold mb-1.5 flex items-center gap-1">
              <span>Cuentas de prueba rápida:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => fillDemoAccount('socio@gymflow.io', 'Password123!')}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-[#24005b] hover:bg-[#35007f] text-[#c4c9ac] hover:text-white border border-[#35007f] transition-colors"
              >
                socio@gymflow.io
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('admin@gymflow.io', 'Admin123!')}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-[#24005b] hover:bg-[#35007f] text-[#c4c9ac] hover:text-white border border-[#35007f] transition-colors"
              >
                admin@gymflow.io
              </button>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting || googleLoading}
          className="w-full bg-[#c3f400] hover:bg-[#abd600] text-[#140039] font-black py-3 px-4 rounded-full text-xs uppercase tracking-wider transition-all shadow-glow-lime active:scale-98 disabled:opacity-50 flex items-center justify-center space-x-2 mt-2"
        >
          {submitting ? (
            <span>Conectando...</span>
          ) : registering ? (
            <>
              <UserPlus className="w-4 h-4" />
              <span>Crear Cuenta de Socio</span>
            </>
          ) : (
            <>
              <LogIn className="w-4 h-4" />
              <span>Iniciar Sesión con Correo</span>
            </>
          )}
        </button>

        {/* Feedback Message */}
        {message && (
          <div
            className={`p-3 rounded-2xl text-xs font-medium flex items-start space-x-2 border transition-all ${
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

        {/* Opción secundaria: PKCE */}
        <div className="pt-1 text-center">
          <button
            type="button"
            disabled={oauthLoading}
            onClick={handleOAuthLogin}
            className="text-[10px] text-[#8e9379] hover:text-[#c4c9ac] inline-flex items-center gap-1 transition-colors"
          >
            <KeyRound className="w-3 h-3 text-[#c3f400]" />
            <span>{oauthLoading ? 'Iniciando PKCE...' : 'Acceso alternativo con OAuth 2.1 PKCE'}</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
          </button>
        </div>

        {onCancel && (
          <div className="text-center pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="text-xs text-[#c4c9ac] hover:text-white underline"
            >
              Cerrar ventana
            </button>
          </div>
        )}
      </form>

      {/* Modal de Restablecimiento de Contraseña */}
      {showForgotPassword && (
        <div className="absolute inset-0 bg-[#1a0046]/95 backdrop-blur-md p-6 flex flex-col justify-center items-center z-20 animate-fadeIn">
          <div className="w-full space-y-4">
            <div className="text-center space-y-1">
              <Key className="w-8 h-8 text-[#c3f400] mx-auto mb-2" />
              <h3 className="text-lg font-audiowide text-white">Recuperar Contraseña</h3>
              <p className="text-xs text-[#c4c9ac]">
                Ingresa tu correo para recibir un enlace de restablecimiento:
              </p>
            </div>

            <form onSubmit={handleResetPassword} className="space-y-3">
              <input
                type="email"
                placeholder="socio@gymflow.io"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                required
                className="w-full bg-[#140039] text-white px-4 py-3 rounded-xl border border-[#35007f] focus:border-[#c3f400] text-xs focus:outline-none"
              />

              {resetMessage && (
                <div
                  className={`p-3 rounded-xl text-xs flex items-start gap-2 border ${
                    resetSuccess
                      ? 'bg-green-950/70 border-green-500/50 text-green-300'
                      : 'bg-red-950/70 border-red-500/50 text-red-200'
                  }`}
                >
                  {resetSuccess ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-green-400 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
                  )}
                  <span>{resetMessage}</span>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(false)}
                  className="flex-1 py-2.5 bg-[#24005b] hover:bg-[#35007f] text-[#c4c9ac] hover:text-white text-xs font-semibold rounded-xl"
                >
                  Volver
                </button>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="flex-1 py-2.5 bg-[#c3f400] hover:bg-[#abd600] text-[#140039] text-xs font-bold rounded-xl flex items-center justify-center gap-1"
                >
                  <span>{resetLoading ? 'Enviando...' : 'Enviar Enlace'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
