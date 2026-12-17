import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LogIn,
  UserPlus,
  Mail,
  Lock,
  User,
  Phone,
  CheckCircle2,
  AlertCircle,
  Download,
  ShieldCheck
} from 'lucide-react';

export default function AuthScreen({ onOpenDownloadModal }) {
  const { signIn, signUp, signInWithGoogle, sendPasswordReset, isConfigured } = useAuth();

  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [phone, setPhone] = useState('');

  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitting, setForgotSubmitting] = useState(false);
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);

  const handleGoogleAuth = async () => {
    setMessage('');
    setIsError(false);
    setGoogleLoading(true);
    try {
      const res = await signInWithGoogle();
      if (res?.error) {
        setIsError(true);
        setMessage(res.error.message || 'No se pudo conectar con Google.');
      }
    } catch (err) {
      setIsError(true);
      setMessage(err.message || 'Error al conectar con Google.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setIsError(false);
    setSubmitting(true);

    try {
      if (activeTab === 'login') {
        const res = await signIn(email, password);
        if (res.error) {
          setIsError(true);
          setMessage(res.error.message || 'Credenciales inválidas.');
        }
      } else {
        const metadata = {
          nombre: nombre.trim(),
          apellidos: apellidos.trim(),
          phone: phone.trim(),
          name: `${nombre.trim()} ${apellidos.trim()}`.trim()
        };
        const res = await signUp(email, password, metadata);
        if (res.error) {
          setIsError(true);
          setMessage(res.error.message || 'Error al registrar la cuenta.');
        } else if (res.requiresConfirmation) {
          setIsError(false);
          setMessage('Cuenta creada. Revisa tu correo electrónico para confirmar tu acceso.');
        }
      }
    } catch (err) {
      setIsError(true);
      setMessage(err.message || 'Error inesperado durante la autenticación.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotMessage('');
    setForgotSubmitting(true);
    try {
      const res = await sendPasswordReset(forgotEmail);
      if (res.error) {
        setForgotSuccess(false);
        setForgotMessage(res.error.message || 'No se pudo enviar el enlace.');
      } else {
        setForgotSuccess(true);
        setForgotMessage('Revisa tu bandeja de entrada para restablecer tu contraseña.');
      }
    } catch (err) {
      setForgotSuccess(false);
      setForgotMessage(err.message || 'Error al procesar la solicitud.');
    } finally {
      setForgotSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0221] text-[#eaddff] font-sans flex flex-col justify-between selection:bg-[#CCFF00] selection:text-[#0D0221] relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[560px] h-[320px] bg-[#CCFF00]/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[420px] h-[320px] bg-[#00E5FF]/10 blur-[140px] rounded-full pointer-events-none" />

      <header className="w-full border-b border-white/10 bg-[#0D0221]/85 backdrop-blur-xl z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img src="/flow_logo.svg" alt="Gymflow" className="h-8 w-auto object-contain" />
            <span className="hidden sm:inline-block text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-[#180736] text-[#00E5FF] border border-[#00E5FF]/30">
              GYMFLOW OS
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenDownloadModal}
            className="inline-flex items-center space-x-2 bg-transparent hover:bg-white/5 text-white border border-white/25 px-3.5 py-2 rounded-full font-semibold text-xs transition-all active:scale-95"
          >
            <Download className="w-3.5 h-3.5 text-[#CCFF00]" />
            <span>Descargar APK</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 z-10 my-4">
        <div className="w-full max-w-md bg-[#180736] border border-white/15 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#240E4B] border border-white/10 text-[11px] font-mono text-[#c4c9ac]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#CCFF00]" />
              <span>ACCESO UNIFICADO POR ROL</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-audiowide uppercase text-white tracking-tight">
              ENTRA A <span className="text-[#CCFF00]">GYMFLOW</span>
            </h1>
            <p className="text-xs text-[#c4c9ac]">
              Inicia sesión con tu cuenta para acceder a tu pase QR, reloj en vivo, entrenador IA o panel operativo.
            </p>
          </div>

          {!isConfigured && (
            <div className="p-3 rounded-xl bg-[#FFAB00]/10 border border-[#FFAB00]/30 text-[#FFAB00] text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Faltan las variables <code className="font-mono">VITE_SUPABASE_URL</code> y{' '}
                <code className="font-mono">VITE_SUPABASE_PUBLISHABLE_KEY</code> en tu entorno.
              </span>
            </div>
          )}

          {/* Pestañas */}
          <div className="flex bg-[#0D0221] p-1 rounded-2xl border border-white/10">
            <button
              type="button"
              onClick={() => {
                setActiveTab('login');
                setMessage('');
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                activeTab === 'login'
                  ? 'bg-[#240E4B] text-[#CCFF00] border border-[#CCFF00]/40'
                  : 'text-[#c4c9ac] hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Iniciar Sesión</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('register');
                setMessage('');
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                activeTab === 'register'
                  ? 'bg-[#240E4B] text-[#CCFF00] border border-[#CCFF00]/40'
                  : 'text-[#c4c9ac] hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Registrarse</span>
            </button>
          </div>

          {/* Botón Secundario Outline: Google */}
          <button
            type="button"
            onClick={handleGoogleAuth}
            disabled={googleLoading || !isConfigured}
            className="w-full py-3 px-4 rounded-2xl bg-transparent hover:bg-white/5 border border-white/25 hover:border-white/40 text-white font-semibold text-xs flex items-center justify-center space-x-3 transition-all active:scale-98 disabled:opacity-50"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>
              {googleLoading
                ? 'Conectando con Google...'
                : activeTab === 'login'
                  ? 'Continuar con Google'
                  : 'Registrarse con Google'}
            </span>
          </button>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-white/10 w-full" />
            <span className="bg-[#180736] px-3 text-[10px] font-mono uppercase text-[#c4c9ac] absolute">
              o con tu correo
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {activeTab === 'register' && (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[#c4c9ac]">Nombre</label>
                    <div className="relative">
                      <User className="w-3.5 h-3.5 text-[#c4c9ac] absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        placeholder="Nombre"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        className="w-full bg-[#240E4B] border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-[#c4c9ac]/40 focus:border-[#CCFF00] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[#c4c9ac]">Apellidos</label>
                    <input
                      type="text"
                      placeholder="Apellidos"
                      value={apellidos}
                      onChange={(e) => setApellidos(e.target.value)}
                      className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-[#c4c9ac]/40 focus:border-[#CCFF00] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#c4c9ac]">Teléfono Móvil (Opcional)</label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-[#c4c9ac] absolute left-3 top-3" />
                    <input
                      type="tel"
                      placeholder="+52 55 0000 0000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-[#240E4B] border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-[#c4c9ac]/40 focus:border-[#CCFF00] focus:outline-none font-mono"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#c4c9ac]">Correo Electrónico</label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-[#c4c9ac] absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder="correo@dominio.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#240E4B] border border-white/10 rounded-xl pl-8 pr-3 py-2.5 text-xs text-white placeholder-[#c4c9ac]/40 focus:border-[#CCFF00] focus:outline-none font-mono"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[11px] font-semibold text-[#c4c9ac]">Contraseña</label>
                {activeTab === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotModal(true);
                      setForgotEmail(email);
                    }}
                    className="text-[10px] text-[#00E5FF] hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-3.5 h-3.5 text-[#c4c9ac] absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#240E4B] border border-white/10 rounded-xl pl-8 pr-3 py-2.5 text-xs text-white placeholder-[#c4c9ac]/40 focus:border-[#CCFF00] focus:outline-none font-mono"
                />
              </div>
            </div>

            {message && (
              <div
                className={`p-3 rounded-xl border text-xs flex items-center space-x-2 animate-fadeIn ${
                  isError
                    ? 'bg-[#FF1744]/10 border-[#FF1744]/40 text-[#FF1744]'
                    : 'bg-[#00E676]/10 border-[#00E676]/40 text-[#00E676]'
                }`}
              >
                {isError ? (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                )}
                <span>{message}</span>
              </div>
            )}

            {/* Único CTA sólido en la pantalla */}
            <button
              type="submit"
              disabled={submitting || !isConfigured}
              className="w-full py-3.5 rounded-2xl bg-[#CCFF00] hover:bg-[#b8e600] text-[#0D0221] font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(204,255,0,0.28)] active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {activeTab === 'login' ? (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>{submitting ? 'Verificando...' : 'Iniciar Sesión'}</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>{submitting ? 'Creando cuenta...' : 'Crear Cuenta de Socio'}</span>
                </>
              )}
            </button>
          </form>
        </div>
      </main>

      <footer className="w-full border-t border-white/10 py-4 text-center text-xs text-[#c4c9ac]/70 z-10">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Gymflow OS · Gestión Biométrica y Entrenamiento IA</span>
          <span className="font-mono text-[11px] tabular-nums">© {new Date().getFullYear()} Gymflow</span>
        </div>
      </footer>

      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-sm bg-[#180736] border border-white/20 rounded-3xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-audiowide uppercase text-white">Recuperar Acceso</h3>
            <p className="text-xs text-[#c4c9ac]">
              Ingresa el correo asociado a tu cuenta para recibir el enlace de restablecimiento.
            </p>

            <form onSubmit={handleForgotSubmit} className="space-y-3">
              <input
                type="email"
                required
                placeholder="tu@correo.com"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none font-mono"
              />

              {forgotMessage && (
                <div
                  className={`p-2.5 rounded-xl border text-xs flex items-center space-x-2 ${
                    forgotSuccess
                      ? 'bg-[#00E676]/10 border-[#00E676]/40 text-[#00E676]'
                      : 'bg-[#FF1744]/10 border-[#FF1744]/40 text-[#FF1744]'
                  }`}
                >
                  {forgotSuccess ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{forgotMessage}</span>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  disabled={forgotSubmitting}
                  className="flex-1 py-2.5 rounded-xl bg-[#CCFF00] text-[#0D0221] font-black text-xs uppercase"
                >
                  {forgotSubmitting ? 'Enviando...' : 'Enviar Enlace'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotModal(false);
                    setForgotMessage('');
                  }}
                  className="px-4 py-2.5 rounded-xl text-xs text-[#c4c9ac] hover:text-white border border-white/15"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
