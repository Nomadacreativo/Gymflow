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
  ShieldCheck, 
  ArrowRight,
  Sparkles,
  Smartphone
} from 'lucide-react';

export default function AuthScreen({ onOpenDownloadModal }) {
  const { signIn, signUp, signInWithGoogle, sendPasswordReset } = useAuth();
  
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

  // Modal para restablecer contraseña
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitting, setForgotSubmitting] = useState(false);
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);

  // Manejo de Google Sign-In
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

  // Manejo de Login / Registro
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
          setMessage(res.error.message || 'Error al iniciar sesión.');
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
        }
      }
    } catch (err) {
      setIsError(true);
      setMessage(err.message || 'Error inesperado durante la autenticación.');
    } finally {
      setSubmitting(false);
    }
  };

  // Restablecer contraseña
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
        setForgotMessage('Enlace de restablecimiento generado con éxito.');
      }
    } catch (err) {
      setForgotSuccess(false);
      setForgotMessage(err.message || 'Error al procesar la solicitud.');
    } finally {
      setForgotSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0221] text-[#eaddff] font-lexend flex flex-col justify-between selection:bg-[#CCFF00] selection:text-[#0D0221] relative overflow-hidden">
      
      {/* Luces atmosféricas de fondo (Cyber-Fitness) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-[#CCFF00]/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[450px] h-[350px] bg-[#00E5FF]/10 blur-[140px] rounded-full pointer-events-none" />

      {/* Barra Superior con Logo y Botón Ghost APK */}
      <header className="w-full border-b border-white/10 bg-[#0D0221]/80 backdrop-blur-xl z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img 
              src="/flow_logo.svg" 
              alt="Gymflow" 
              className="h-8 sm:h-9 w-auto object-contain"
            />
            <span className="hidden sm:inline-block text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-[#180736] text-[#CCFF00] border border-[#CCFF00]/40">
              ACCESO DE USUARIO
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenDownloadModal}
            className="inline-flex items-center space-x-2 bg-transparent hover:bg-[#CCFF00]/10 text-[#CCFF00] border border-[#CCFF00] px-3.5 sm:px-4 py-2 rounded-full font-bold text-xs transition-all shadow-[0_0_10px_rgba(204,255,0,0.15)] active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Descargar APK</span>
          </button>
        </div>
      </header>

      {/* Contenedor Central */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 z-10 my-4">
        <div className="w-full max-w-md bg-[#180736] border border-white/15 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative">
          
          {/* Encabezado */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-mono text-[#c4c9ac]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#CCFF00]" />
              <span>PLATAFORMA PRIVADA GYMFLOW</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-audiowide text-white tracking-tight">
              BIENVENIDO A <span className="text-[#CCFF00]">GYMFLOW</span>
            </h1>
            <p className="text-xs text-[#c4c9ac]">
              Inicia sesión o regístrate para acceder a tu pase QR, reloj de series y entrenador personal con IA.
            </p>
          </div>

          {/* Pestañas de Navegación: Iniciar Sesión / Registrarse */}
          <div className="flex bg-[#0D0221] p-1 rounded-2xl border border-white/10">
            <button
              type="button"
              onClick={() => {
                setActiveTab('login');
                setMessage('');
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                activeTab === 'login'
                  ? 'bg-[#180736] text-[#CCFF00] border border-[#CCFF00]/40 shadow-sm'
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
                  ? 'bg-[#180736] text-[#CCFF00] border border-[#CCFF00]/40 shadow-sm'
                  : 'text-[#c4c9ac] hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Registrarse</span>
            </button>
          </div>

          {/* Botón de Google Sign-In */}
          <div>
            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={googleLoading}
              className="w-full py-3 px-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 hover:border-white/25 text-white font-semibold text-xs flex items-center justify-center space-x-3 transition-all active:scale-98 disabled:opacity-50"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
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
              <span>{googleLoading ? 'Conectando con Google...' : activeTab === 'login' ? 'Continuar con Google' : 'Registrarse con Google'}</span>
            </button>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-white/10 w-full" />
            <span className="bg-[#180736] px-3 text-[10px] font-mono uppercase text-[#c4c9ac] absolute">
              o con tu correo
            </span>
          </div>

          {/* Formulario de Correo / Contraseña */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {activeTab === 'register' && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[#c4c9ac]">Nombre</label>
                    <div className="relative">
                      <User className="w-3.5 h-3.5 text-[#c4c9ac] absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        placeholder="Ej. Carlos"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        className="w-full bg-[#0D0221] border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-[#c4c9ac]/40 focus:border-[#CCFF00] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[#c4c9ac]">Apellidos</label>
                    <input
                      type="text"
                      placeholder="Ej. Silva"
                      value={apellidos}
                      onChange={(e) => setApellidos(e.target.value)}
                      className="w-full bg-[#0D0221] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-[#c4c9ac]/40 focus:border-[#CCFF00] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#c4c9ac]">Teléfono Móvil (Opcional)</label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-[#c4c9ac] absolute left-3 top-3" />
                    <input
                      type="tel"
                      placeholder="+34 600 000 000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-[#0D0221] border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-[#c4c9ac]/40 focus:border-[#CCFF00] focus:outline-none font-mono"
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
                  placeholder="usuario@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0D0221] border border-white/10 rounded-xl pl-8 pr-3 py-2.5 text-xs text-white placeholder-[#c4c9ac]/40 focus:border-[#CCFF00] focus:outline-none font-mono"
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
                    className="text-[10px] text-[#CCFF00] hover:underline"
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
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0D0221] border border-white/10 rounded-xl pl-8 pr-3 py-2.5 text-xs text-white placeholder-[#c4c9ac]/40 focus:border-[#CCFF00] focus:outline-none font-mono"
                />
              </div>
            </div>

            {/* Mensajes de Estado */}
            {message && (
              <div className={`p-3 rounded-xl border text-xs flex items-center space-x-2 animate-fadeIn ${
                isError 
                  ? 'bg-red-950/70 border-red-500/40 text-red-300' 
                  : 'bg-green-950/70 border-green-500/40 text-green-300'
              }`}>
                {isError ? (
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                )}
                <span>{message}</span>
              </div>
            )}

            {/* Botón Primario Sólido */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-2xl bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(204,255,0,0.3)] active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {activeTab === 'login' ? (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>{submitting ? 'Verificando...' : 'Iniciar Sesión'}</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>{submitting ? 'Registrando...' : 'Crear mi Cuenta de Usuario'}</span>
                </>
              )}
            </button>
          </form>

        </div>
      </main>

      {/* Footer Minimalista */}
      <footer className="w-full border-t border-white/10 py-5 text-center text-xs text-[#c4c9ac]/60 z-10">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Gymflow · Sistema de Control de Acceso y Entrenamiento Personal</span>
          <span className="font-mono text-[11px]">© {new Date().getFullYear()} Todos los derechos reservados</span>
        </div>
      </footer>

      {/* Modal de Olvidé mi Contraseña */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-sm bg-[#180736] border border-white/20 rounded-3xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Recuperar Contraseña</h3>
            <p className="text-xs text-[#c4c9ac]">
              Ingresa el correo electrónico asociado a tu cuenta para restablecer el acceso.
            </p>

            <form onSubmit={handleForgotSubmit} className="space-y-3">
              <input
                type="email"
                required
                placeholder="tu@correo.com"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                className="w-full bg-[#0D0221] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-[#CCFF00] focus:outline-none font-mono"
              />

              {forgotMessage && (
                <div className={`p-2.5 rounded-xl border text-xs flex items-center space-x-2 ${
                  forgotSuccess ? 'bg-green-950/60 border-green-500/40 text-green-300' : 'bg-red-950/60 border-red-500/40 text-red-300'
                }`}>
                  {forgotSuccess ? <CheckCircle2 className="w-3.5 h-3.5 text-green-400" /> : <AlertCircle className="w-3.5 h-3.5 text-red-400" />}
                  <span>{forgotMessage}</span>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  disabled={forgotSubmitting}
                  className="flex-1 py-2 rounded-xl bg-[#CCFF00] text-[#0D0221] font-bold text-xs"
                >
                  {forgotSubmitting ? 'Enviando...' : 'Enviar Enlace'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotModal(false);
                    setForgotMessage('');
                  }}
                  className="px-4 py-2 rounded-xl text-xs text-[#c4c9ac] hover:text-white"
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
