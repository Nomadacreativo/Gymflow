import React, { useState, useEffect } from 'react';
import { 
  QrCode, 
  Download, 
  Zap, 
  ShieldCheck, 
  Cpu, 
  Activity, 
  Smartphone, 
  Users, 
  CheckCircle2, 
  RefreshCw, 
  Radio, 
  ChevronRight,
  ExternalLink,
  Sparkles,
  Dumbbell,
  Clock,
  Flame,
  Key,
  LogIn,
  LogOut,
  User,
  Database,
  X
} from 'lucide-react';
import { useAuth } from './context/AuthContext';
import Login from './components/Login';
import { recordAccessLog } from './services/gymAccess';

export default function App() {
  const { user, loading: authLoading, signOut } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [qrToken, setQrToken] = useState('GF-ZK-98421-PASS');
  const [totpCode, setTotpCode] = useState('842-109');
  const [countdown, setCountdown] = useState(45);
  const [isSimulatingScan, setIsSimulatingScan] = useState(false);
  const [scanStatus, setScanStatus] = useState(null);
  const [recentAccesses, setRecentAccesses] = useState([
    { id: '1', user: 'Carlos Mendoza', role: 'Socio Pro', time: 'Hace 2 min', type: 'Entrada Torniquete #1', status: 'Permitido' },
    { id: '2', user: 'Laura Silva', role: 'Socio Elite', time: 'Hace 5 min', type: 'Entrada Torniquete #2', status: 'Permitido' },
    { id: '3', user: 'Diego Torres', role: 'Coach', time: 'Hace 11 min', type: 'Salida Torniquete #1', status: 'Permitido' },
    { id: '4', user: 'Membresía Vencida', role: 'Invitado', time: 'Hace 18 min', type: 'Torniquete #1', status: 'Denegado' },
  ]);
  const [selectedTab, setSelectedTab] = useState('overview');

  // TOTP countdown effect
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          generateNewQr();
          return 45;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const generateNewQr = () => {
    const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
    const randomTotp = Math.floor(100000 + Math.random() * 900000).toString().replace(/(\d{3})(\d{3})/, '$1-$2');
    setQrToken(`GF-ZK-${randomHex}-PASS`);
    setTotpCode(randomTotp);
    setCountdown(45);
  };

  const handleSimulateScan = () => {
    setIsSimulatingScan(true);
    setScanStatus({ type: 'scanning', text: 'Validando con torniquete ZKTeco SpeedGate & Supabase...' });
    
    setTimeout(async () => {
      setIsSimulatingScan(false);
      setScanStatus({ type: 'success', text: 'Acceso autorizado · Torniquete SpeedGate #1 Abierto' });
      
      const currentUserName = user?.email ? user.email.split('@')[0] : 'Socio Activo';
      const currentUserRole = user ? 'Socio Autenticado' : 'Socio Pro';

      const newAccess = {
        id: Date.now().toString(),
        user: currentUserName,
        role: currentUserRole,
        time: 'Justo ahora',
        type: 'Entrada Torniquete #1',
        status: 'Permitido'
      };
      setRecentAccesses(prev => [newAccess, ...prev.slice(0, 4)]);

      // Sincronizar en base de datos de Supabase
      try {
        await recordAccessLog({
          userId: user?.id || 'anon_demo_user',
          userName: currentUserName,
          role: currentUserRole,
          terminal: 'SpeedGate #1',
          status: 'Permitido'
        });
      } catch (e) {
        console.warn('Registro local completado, pendiente sincronización en cloud:', e);
      }

      setTimeout(() => {
        setScanStatus(null);
      }, 5000);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#140039] text-[#eaddff] font-lexend flex flex-col">
      {/* Top Cyber Navigation Bar */}
      <header className="sticky top-0 z-50 glass-panel border-b border-white/10 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <img 
              src="/flow_logo.svg" 
              alt="Gymflow Official Logo" 
              className="h-9 w-auto object-contain"
            />
            <span className="text-xs font-mono uppercase px-2 py-0.5 rounded-full bg-[#c3f400]/20 text-[#c3f400] border border-[#c3f400]/40">
              PRO v1.0
            </span>
          </div>

          <nav className="hidden md:flex items-center space-x-8">
            <button 
              onClick={() => setSelectedTab('overview')} 
              className={`text-sm font-medium transition-colors ${selectedTab === 'overview' ? 'text-[#c3f400] font-bold' : 'text-[#c4c9ac] hover:text-white'}`}
            >
              Control de Acceso
            </button>
            <button 
              onClick={() => setSelectedTab('ai')} 
              className={`text-sm font-medium transition-colors ${selectedTab === 'ai' ? 'text-[#c3f400] font-bold' : 'text-[#c4c9ac] hover:text-white'}`}
            >
              Gemini AI Coach
            </button>
            <button 
              onClick={() => setSelectedTab('hardware')} 
              className={`text-sm font-medium transition-colors ${selectedTab === 'hardware' ? 'text-[#c3f400] font-bold' : 'text-[#c4c9ac] hover:text-white'}`}
            >
              Hardware & Torniquetes
            </button>
          </nav>

          <div className="flex items-center space-x-3">
            {/* Supabase Auth State in Header */}
            {user ? (
              <div className="flex items-center space-x-2 bg-[#1a0046] border border-[#35007f] px-3 py-1.5 rounded-full">
                <div className="w-7 h-7 rounded-full bg-[#c3f400] text-[#140039] font-black flex items-center justify-center text-xs">
                  {user.email ? user.email.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="hidden sm:block text-left text-xs max-w-[140px] truncate">
                  <span className="text-white font-semibold truncate block">{user.email}</span>
                </div>
                <button
                  onClick={() => signOut()}
                  title="Cerrar Sesión"
                  className="text-[#c4c9ac] hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="inline-flex items-center space-x-2 bg-white/10 hover:bg-white/15 text-white border border-[#35007f] hover:border-[#c3f400] px-4 py-2 rounded-full font-semibold text-xs transition-all"
              >
                <LogIn className="w-4 h-4 text-[#c3f400]" />
                <span>Iniciar Sesión / Registro</span>
              </button>
            )}

            <a 
              href="#download" 
              className="inline-flex items-center space-x-2 bg-[#c3f400] hover:bg-[#abd600] text-[#140039] px-4 sm:px-5 py-2 sm:py-2.5 rounded-full font-bold text-xs sm:text-sm transition-all shadow-glow-lime active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span>Descargar APK</span>
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#4700a6]/30 blur-[120px] pointer-events-none -z-10 rounded-full" />
        
        <div className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-[#c4c9ac]">
            <Radio className="w-3.5 h-3.5 text-[#c3f400] animate-pulse" />
            <span>Sincronización en vivo con Supabase Auth & Cloud Database</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-audiowide font-normal text-white tracking-tight leading-tight">
            POTENCIA TU GIMNASIO CON <span className="text-[#c3f400]">GYMFLOW</span>
          </h1>

          <p className="text-lg text-[#c4c9ac] max-w-2xl mx-auto">
            Plataforma de alto rendimiento para control de acceso con pases QR dinámicos, integración directa con torniquetes biométricos e inteligencia artificial generativa con Gemini.
          </p>
        </div>

        {/* Live Interactive Demo Grid */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Card 1: Interactive Access Pass with Laser Bar */}
          <div className="lg:col-span-5 glass-panel-highlight rounded-3xl p-6 sm:p-8 space-y-6 relative overflow-hidden shadow-glow-purple">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-xs font-mono uppercase text-[#c3f400] tracking-widest block">PASE DIGITAL ACTIVO</span>
                <h3 className="text-xl font-bold text-white">Sede Central · Olympic Club</h3>
              </div>
              <span className="px-3 py-1 bg-[#c3f400] text-[#140039] text-xs font-black rounded-full uppercase">
                Socio Pro
              </span>
            </div>

            {/* QR Viewport */}
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative w-44 h-44 bg-white rounded-2xl p-3 flex items-center justify-center overflow-hidden border-2 border-[#c3f400]/40 shadow-inner">
                {/* SVG QR Simulation */}
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  {/* Outer Finders */}
                  <rect x="5" y="5" width="26" height="26" fill="#000" rx="3" />
                  <rect x="9" y="9" width="18" height="18" fill="#fff" rx="2" />
                  <rect x="13" y="13" width="10" height="10" fill="#000" rx="1" />

                  <rect x="69" y="5" width="26" height="26" fill="#000" rx="3" />
                  <rect x="73" y="9" width="18" height="18" fill="#fff" rx="2" />
                  <rect x="77" y="13" width="10" height="10" fill="#000" rx="1" />

                  <rect x="5" y="69" width="26" height="26" fill="#000" rx="3" />
                  <rect x="9" y="73" width="18" height="18" fill="#fff" rx="2" />
                  <rect x="13" y="77" width="10" height="10" fill="#000" rx="1" />

                  {/* Alignment pattern */}
                  <rect x="70" y="70" width="20" height="20" fill="#000" rx="2" />
                  <rect x="74" y="74" width="12" height="12" fill="#fff" rx="1" />
                  <rect x="77" y="77" width="6" height="6" fill="#000" />

                  {/* Data modules */}
                  <rect x="36" y="8" width="6" height="6" fill="#000" />
                  <rect x="48" y="8" width="6" height="6" fill="#000" />
                  <rect x="42" y="18" width="6" height="6" fill="#000" />
                  <rect x="54" y="18" width="6" height="6" fill="#000" />
                  <rect x="8" y="38" width="6" height="6" fill="#000" />
                  <rect x="18" y="48" width="6" height="6" fill="#000" />
                  <rect x="38" y="38" width="8" height="8" fill="#000" />
                  <rect x="52" y="38" width="6" height="6" fill="#000" />
                  <rect x="38" y="54" width="6" height="6" fill="#000" />
                  <rect x="50" y="52" width="8" height="8" fill="#000" />
                  <rect x="68" y="44" width="6" height="6" fill="#000" />
                  <rect x="82" y="44" width="6" height="6" fill="#000" />
                  
                  {/* Center Gymflow Bolt */}
                  <rect x="42" y="42" width="16" height="16" fill="#140039" rx="3" />
                  <path d="M51 44 L46 50 L49 50 L48 56 L54 50 L51 50 Z" fill="#c3f400" />
                </svg>

                {/* Laser Scanning Line Animation */}
                <div className="absolute left-0 right-0 h-1 bg-[#c3f400] shadow-[0_0_8px_#c3f400] animate-scanline" />
              </div>

              <div className="flex-1 space-y-3 w-full">
                <div className="bg-black/30 rounded-xl p-3 border border-white/10">
                  <div className="flex items-center justify-between text-xs text-[#c4c9ac] mb-1">
                    <span className="flex items-center gap-1"><Key className="w-3 h-3 text-[#c3f400]" /> Token Firestore</span>
                    <span className="font-mono text-[#c3f400]">{countdown}s</span>
                  </div>
                  <div className="font-mono text-sm text-white font-bold tracking-wider truncate">
                    {qrToken}
                  </div>
                </div>

                <div className="bg-black/30 rounded-xl p-3 border border-white/10">
                  <div className="text-xs text-[#c4c9ac] mb-1">Código Dinámico TOTP</div>
                  <div className="font-mono text-xl text-[#c3f400] font-black tracking-widest">
                    {totpCode}
                  </div>
                </div>
              </div>
            </div>

            {/* Turnstile Actions */}
            <div className="space-y-3 pt-2">
              <button
                onClick={handleSimulateScan}
                disabled={isSimulatingScan}
                className="w-full bg-[#c3f400] hover:bg-[#abd600] text-[#140039] font-bold py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition-all shadow-glow-lime active:scale-98 disabled:opacity-50"
              >
                <Radio className={`w-5 h-5 ${isSimulatingScan ? 'animate-spin' : ''}`} />
                <span>{isSimulatingScan ? 'Verificando con ZKTeco...' : 'Simular Escaneo en Torniquete'}</span>
              </button>

              <button
                onClick={generateNewQr}
                className="w-full bg-white/5 hover:bg-white/10 text-white font-semibold py-2.5 px-4 rounded-xl border border-white/15 flex items-center justify-center space-x-2 transition-all text-sm"
              >
                <RefreshCw className="w-4 h-4 text-[#c3f400]" />
                <span>Generar Nuevo Token QR</span>
              </button>
            </div>

            {/* Scan Feedback Banner */}
            {scanStatus && (
              <div className={`p-4 rounded-2xl border flex items-center space-x-3 transition-all ${
                scanStatus.type === 'success' 
                  ? 'bg-green-950/60 border-green-500/50 text-green-300' 
                  : 'bg-purple-950/60 border-[#c3f400]/40 text-[#c3f400]'
              }`}>
                {scanStatus.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
                ) : (
                  <RefreshCw className="w-5 h-5 text-[#c3f400] animate-spin shrink-0" />
                )}
                <span className="text-sm font-semibold">{scanStatus.text}</span>
              </div>
            )}
          </div>

          {/* Card 2: Live Torniquete Access Event Log & Gemini AI Coach */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Live Access Feed */}
            <div className="glass-panel rounded-3xl p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-[#c3f400]/10 flex items-center justify-center text-[#c3f400] border border-[#c3f400]/30">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Registro de Torniquetes en Tiempo Real</h3>
                    <p className="text-xs text-[#c4c9ac]">Validación instantánea en Cloud Firestore</p>
                  </div>
                </div>
                <span className="flex items-center space-x-1.5 text-xs text-green-400 font-mono">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
                  <span>ONLINE</span>
                </span>
              </div>

              <div className="space-y-2.5">
                {recentAccesses.map((item) => (
                  <div key={item.id} className="bg-black/30 rounded-xl p-3.5 flex items-center justify-between border border-white/5 hover:border-white/15 transition-colors">
                    <div className="flex items-center space-x-3">
                      <div className={`w-2.5 h-2.5 rounded-full ${item.status === 'Permitido' ? 'bg-green-400 shadow-[0_0_8px_#4ade80]' : 'bg-red-400 shadow-[0_0_8px_#f87171]'}`} />
                      <div>
                        <div className="text-sm font-bold text-white">{item.user}</div>
                        <div className="text-xs text-[#c4c9ac] flex items-center space-x-2">
                          <span>{item.type}</span>
                          <span>•</span>
                          <span className="text-[#c3f400]">{item.role}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        item.status === 'Permitido' 
                          ? 'bg-green-500/10 text-green-400 border border-green-500/30' 
                          : 'bg-red-500/10 text-red-400 border border-red-500/30'
                      }`}>
                        {item.status}
                      </span>
                      <div className="text-[11px] text-[#c4c9ac]/60 mt-1">{item.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Gemini AI Coach Banner */}
            <div className="glass-panel rounded-3xl p-6 sm:p-7 relative overflow-hidden">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#c3f400]/10 border border-[#c3f400]/30 text-xs font-mono text-[#c3f400]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Gemini AI Engine Integrado</span>
                  </div>
                  <h4 className="text-xl font-bold text-white">Rutinas y Macronutrientes Dinámicos</h4>
                  <p className="text-sm text-[#c4c9ac]">
                    Ajuste automático de volumen de hipertrofia, series RIR/RPE y distribución de macros basado en el progreso biométrico del atleta.
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-3 gap-3 text-center">
                <div className="bg-black/20 p-2.5 rounded-xl border border-white/5">
                  <div className="text-xs text-[#c4c9ac]">Proteína</div>
                  <div className="text-lg font-bold text-[#c3f400]">185g</div>
                </div>
                <div className="bg-black/20 p-2.5 rounded-xl border border-white/5">
                  <div className="text-xs text-[#c4c9ac]">Carbohidratos</div>
                  <div className="text-lg font-bold text-white">290g</div>
                </div>
                <div className="bg-black/20 p-2.5 rounded-xl border border-white/5">
                  <div className="text-xs text-[#c4c9ac]">Grasas Saludables</div>
                  <div className="text-lg font-bold text-white">65g</div>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Download Section (For Hostinger APK Distribution) */}
      <section id="download" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="glass-panel-highlight rounded-3xl p-8 sm:p-12 text-center space-y-6 relative overflow-hidden">
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="w-16 h-16 bg-[#c3f400] rounded-2xl flex items-center justify-center text-[#140039] mx-auto shadow-glow-lime">
              <Smartphone className="w-8 h-8" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-audiowide text-white">
              INSTALA GYMFLOW EN TU DISPOSITIVO
            </h2>
            <p className="text-[#c4c9ac]">
              Descarga la aplicación nativa para Android compilada con Jetpack Compose, lista para gestionar accesos, rutinas y socios en tu gimnasio.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <a
              href="downloads/gymflow.apk"
              download
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-3 bg-[#c3f400] hover:bg-[#abd600] text-[#140039] px-8 py-4 rounded-2xl font-black text-lg transition-all shadow-glow-lime active:scale-95"
            >
              <Download className="w-6 h-6" />
              <span>Descargar APK (Android)</span>
            </a>

            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-3 bg-white/10 hover:bg-white/15 text-white px-8 py-4 rounded-2xl font-bold text-lg border border-white/20 transition-all"
            >
              <span>Ver en GitHub</span>
              <ExternalLink className="w-5 h-5 text-[#c4c9ac]" />
            </a>
          </div>

          <div className="pt-6 text-xs text-[#c4c9ac]/70 flex items-center justify-center space-x-6">
            <span>• Versión: 1.0.0 Pro</span>
            <span>• Requisito: Android 8.0+</span>
            <span>• Integración: Firestore & ZKTeco</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-white/10 py-8 px-4 sm:px-6 lg:px-8 text-center text-xs text-[#c4c9ac]/60">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <img 
              src="/flow_logo.svg" 
              alt="Gymflow" 
              className="h-6 w-auto object-contain"
            />
            <span className="text-white/60 font-mono text-[11px]">— Kinetic Noir Architecture</span>
          </div>
          <div>
            © {new Date().getFullYear()} Gymflow. Todos los derechos reservados.
          </div>
        </div>
      </footer>

      {/* Supabase Authentication Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-md">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-[#c4c9ac] hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <Login onCancel={() => setShowAuthModal(false)} />
          </div>
        </div>
      )}
    </div>
  );
}

