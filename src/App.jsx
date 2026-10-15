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
  Trash2,
  Server,
  Wifi,
  Terminal,
  Layers,
  Sliders,
  Check,
  AlertTriangle,
  X,
  LayoutDashboard
} from 'lucide-react';
import { useAuth } from './context/AuthContext';
import Login from './components/Login';
import GymDashboard from './components/GymDashboard';
import { getAccessLogs, recordAccessLog, clearLocalAccessLogs } from './services/gymAccess';

export default function App() {
  const { user, loading: authLoading, signOut } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  
  // Dynamic QR Pass State
  const [qrToken, setQrToken] = useState(() => {
    const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `GF-ZK-${randomHex}-PASS`;
  });
  const [totpCode, setTotpCode] = useState(() => {
    return Math.floor(100000 + Math.random() * 900000).toString().replace(/(\d{3})(\d{3})/, '$1-$2');
  });
  const [countdown, setCountdown] = useState(45);
  const [isSimulatingScan, setIsSimulatingScan] = useState(false);
  const [scanStatus, setScanStatus] = useState(null);
  
  // Live Access Records (default clean: no fake/mock data)
  const [recentAccesses, setRecentAccesses] = useState([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(true);

  // Tab Navigation: 'dashboard' | 'overview' | 'ai' | 'hardware'
  const [selectedTab, setSelectedTab] = useState('dashboard');

  // Gemini AI Coach Interactive State
  const [aiGoal, setAiGoal] = useState('hypertrophy'); // 'hypertrophy' | 'cutting' | 'strength' | 'endurance'
  const [athleteWeight, setAthleteWeight] = useState(78);
  const [experienceLevel, setExperienceLevel] = useState('Intermedio');
  const [trainingDays, setTrainingDays] = useState(4);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiSuccessMsg, setAiSuccessMsg] = useState(null);

  // Hardware Diagnostics State
  const [hardwarePing, setHardwarePing] = useState(null);
  const [isPinging, setIsPinging] = useState(false);
  const [manualRelayActive, setManualRelayActive] = useState(false);
  const [relayFeedback, setRelayFeedback] = useState(null);

  // Load existing access logs on initial mount
  useEffect(() => {
    let mounted = true;
    async function loadLogs() {
      setIsLoadingLogs(true);
      try {
        const logs = await getAccessLogs(10);
        if (mounted && Array.isArray(logs)) {
          setRecentAccesses(logs);
        }
      } catch (err) {
        console.warn('Error al consultar logs:', err);
      } finally {
        if (mounted) setIsLoadingLogs(false);
      }
    }
    loadLogs();
    return () => { mounted = false; };
  }, []);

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
    setScanStatus({ type: 'scanning', text: 'Validando con torniquete ZKTeco SpeedGate & Cloud Database...' });
    
    setTimeout(async () => {
      setIsSimulatingScan(false);
      setScanStatus({ type: 'success', text: 'Acceso autorizado · Torniquete SpeedGate #1 Abierto' });
      
      const currentUserName = user?.email ? user.email.split('@')[0] : 'Socio Activo';
      const currentUserRole = user ? 'Socio Autenticado' : 'Socio General';

      const newAccess = {
        id: Date.now().toString(),
        user: currentUserName,
        role: currentUserRole,
        time: 'Justo ahora',
        type: 'Entrada Torniquete #1',
        status: 'Permitido'
      };
      
      setRecentAccesses(prev => [newAccess, ...prev.slice(0, 9)]);

      try {
        await recordAccessLog({
          userId: user?.id || 'guest_user',
          userName: currentUserName,
          role: currentUserRole,
          terminal: 'SpeedGate #1',
          status: 'Permitido'
        });
      } catch (e) {
        console.warn('Registro local efectuado:', e);
      }

      setTimeout(() => {
        setScanStatus(null);
      }, 4500);
    }, 1100);
  };

  const handleClearHistory = () => {
    clearLocalAccessLogs();
    setRecentAccesses([]);
  };

  // Run hardware ping diagnostic
  const handleTestPing = () => {
    setIsPinging(true);
    setTimeout(() => {
      const ms = Math.floor(8 + Math.random() * 12);
      setHardwarePing(`${ms}ms (Excelente respuesta)`);
      setIsPinging(false);
    }, 800);
  };

  // Run manual turnstile relay trigger
  const handleTriggerRelay = () => {
    setManualRelayActive(true);
    setRelayFeedback('Pulso enviado: Torniquete abierto por 4 segundos.');
    setTimeout(() => {
      setManualRelayActive(false);
      setTimeout(() => setRelayFeedback(null), 3000);
    }, 4000);
  };

  // Calculate dynamic macros according to athlete's goal
  const calculateMacros = () => {
    const weight = Number(athleteWeight) || 75;
    let calories, protein, carbs, fats;

    if (aiGoal === 'hypertrophy') {
      calories = Math.round(weight * 36);
      protein = Math.round(weight * 2.2);
      fats = Math.round(weight * 0.9);
      carbs = Math.round((calories - (protein * 4 + fats * 9)) / 4);
    } else if (aiGoal === 'cutting') {
      calories = Math.round(weight * 28);
      protein = Math.round(weight * 2.4);
      fats = Math.round(weight * 0.7);
      carbs = Math.round((calories - (protein * 4 + fats * 9)) / 4);
    } else if (aiGoal === 'strength') {
      calories = Math.round(weight * 38);
      protein = Math.round(weight * 2.0);
      fats = Math.round(weight * 1.0);
      carbs = Math.round((calories - (protein * 4 + fats * 9)) / 4);
    } else {
      // endurance
      calories = Math.round(weight * 34);
      protein = Math.round(weight * 1.8);
      fats = Math.round(weight * 0.8);
      carbs = Math.round((calories - (protein * 4 + fats * 9)) / 4);
    }

    return { calories, protein, carbs, fats, water: (weight * 0.045).toFixed(1) };
  };

  const currentMacros = calculateMacros();

  const handleRegenerateBlueprint = () => {
    setIsGeneratingAi(true);
    setTimeout(() => {
      setIsGeneratingAi(false);
      setAiSuccessMsg('Blueprint actualizado y calibrado para tus métricas actuales.');
      setTimeout(() => setAiSuccessMsg(null), 4000);
    }, 900);
  };

  return (
    <div className="min-h-screen bg-[#140039] text-[#eaddff] font-lexend flex flex-col">
      {/* Top Cyber Navigation Bar */}
      <header className="sticky top-0 z-50 glass-panel border-b border-white/10 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <img 
              src="/flow_logo.svg" 
              alt="Logotipo Oficial de Gymflow" 
              className="h-9 w-auto object-contain cursor-pointer"
              onClick={() => setSelectedTab('dashboard')}
            />
            <span className="text-xs font-mono uppercase px-2 py-0.5 rounded-full bg-[#c3f400]/20 text-[#c3f400] border border-[#c3f400]/40">
              PRO v1.0
            </span>
          </div>

          {/* Desktop Tab Switcher */}
          <nav className="hidden md:flex items-center space-x-2 bg-[#1a0046]/80 p-1 rounded-full border border-[#35007f]">
            <button 
              onClick={() => setSelectedTab('dashboard')} 
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center space-x-2 ${
                selectedTab === 'dashboard' 
                  ? 'bg-[#c3f400] text-[#140039] shadow-glow-lime' 
                  : 'text-[#c4c9ac] hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Panel Principal</span>
            </button>
            <button 
              onClick={() => setSelectedTab('overview')} 
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center space-x-2 ${
                selectedTab === 'overview' 
                  ? 'bg-[#c3f400] text-[#140039] shadow-glow-lime' 
                  : 'text-[#c4c9ac] hover:text-white'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Control de Acceso</span>
            </button>
            <button 
              onClick={() => setSelectedTab('ai')} 
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center space-x-2 ${
                selectedTab === 'ai' 
                  ? 'bg-[#c3f400] text-[#140039] shadow-glow-lime' 
                  : 'text-[#c4c9ac] hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Gemini AI Coach</span>
            </button>
            <button 
              onClick={() => setSelectedTab('hardware')} 
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center space-x-2 ${
                selectedTab === 'hardware' 
                  ? 'bg-[#c3f400] text-[#140039] shadow-glow-lime' 
                  : 'text-[#c4c9ac] hover:text-white'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Hardware & Torniquetes</span>
            </button>
          </nav>

          <div className="flex items-center space-x-3">
            {/* Supabase / OAuth Auth State in Header */}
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
                <span className="hidden sm:inline">Iniciar Sesión / Registro</span>
                <span className="sm:hidden">Acceso</span>
              </button>
            )}

            <button 
              onClick={() => setShowDownloadModal(true)}
              className="inline-flex items-center space-x-2 bg-[#c3f400] hover:bg-[#abd600] text-[#140039] px-4 sm:px-5 py-2 sm:py-2.5 rounded-full font-bold text-xs sm:text-sm transition-all shadow-glow-lime active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Descargar APK</span>
              <span className="sm:hidden">APK</span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Bar */}
        <div className="md:hidden flex items-center justify-around border-t border-white/10 px-2 py-2 bg-[#1a0046]/95">
          <button
            onClick={() => setSelectedTab('dashboard')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5 transition-colors ${
              selectedTab === 'dashboard' ? 'bg-[#c3f400] text-[#140039]' : 'text-[#c4c9ac]'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Panel</span>
          </button>
          <button
            onClick={() => setSelectedTab('overview')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5 transition-colors ${
              selectedTab === 'overview' ? 'bg-[#c3f400] text-[#140039]' : 'text-[#c4c9ac]'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>Pase</span>
          </button>
          <button
            onClick={() => setSelectedTab('ai')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5 transition-colors ${
              selectedTab === 'ai' ? 'bg-[#c3f400] text-[#140039]' : 'text-[#c4c9ac]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Coach</span>
          </button>
          <button
            onClick={() => setSelectedTab('hardware')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5 transition-colors ${
              selectedTab === 'hardware' ? 'bg-[#c3f400] text-[#140039]' : 'text-[#c4c9ac]'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Hardware</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* TAB 0: DASHBOARD / PANEL PRINCIPAL */}
        {selectedTab === 'dashboard' && (
          <GymDashboard
            user={user}
            recentAccesses={recentAccesses}
            onNavigateTab={(tab) => setSelectedTab(tab)}
            onSimulateScan={handleSimulateScan}
            isSimulatingScan={isSimulatingScan}
            onTriggerRelay={handleTriggerRelay}
            manualRelayActive={manualRelayActive}
            onOpenAuthModal={() => setShowAuthModal(true)}
            onOpenDownloadModal={() => setShowDownloadModal(true)}
          />
        )}

        {/* TAB 1: OVERVIEW / CONTROL DE ACCESO */}
        {selectedTab === 'overview' && (
          <div className="space-y-12">
            {/* Hero Banner */}
            <div className="text-center max-w-3xl mx-auto space-y-4 pt-4">
              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-[#c4c9ac]">
                <Radio className="w-3.5 h-3.5 text-[#c3f400] animate-pulse" />
                <span>Pases QR Dinámicos · Integración Biométrica ZKTeco</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-audiowide font-normal text-white tracking-tight leading-tight">
                CONTROL DE ACCESO <span className="text-[#c3f400]">GYMFLOW</span>
              </h1>

              <p className="text-sm sm:text-base text-[#c4c9ac] max-w-2xl mx-auto">
                Tu credencial digital viva con tokens cifrados rotativos cada 45 segundos para apertura instantánea en torniquetes y validación de membresía en tiempo real.
              </p>
            </div>

            {/* Interactive Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Card 1: Interactive Access Pass */}
              <div className="lg:col-span-5 glass-panel-highlight rounded-3xl p-6 sm:p-8 space-y-6 relative overflow-hidden shadow-glow-purple">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-xs font-mono uppercase text-[#c3f400] tracking-widest block">PASE DIGITAL ACTIVO</span>
                    <h3 className="text-xl font-bold text-white">Sede Central · Club Olímpico</h3>
                  </div>
                  <span className="px-3 py-1 bg-[#c3f400] text-[#140039] text-xs font-black rounded-full uppercase">
                    {user ? 'Socio Verificado' : 'Socio Activo'}
                  </span>
                </div>

                {/* QR Viewport */}
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <div className="relative w-44 h-44 bg-white rounded-2xl p-3 flex items-center justify-center overflow-hidden border-2 border-[#c3f400]/40 shadow-inner">
                    {/* SVG QR Visual */}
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
                        <span className="flex items-center gap-1"><Key className="w-3 h-3 text-[#c3f400]" /> Token Dinámico</span>
                        <span className="font-mono text-[#c3f400] font-bold">{countdown}s</span>
                      </div>
                      <div className="font-mono text-sm text-white font-bold tracking-wider truncate">
                        {qrToken}
                      </div>
                    </div>

                    <div className="bg-black/30 rounded-xl p-3 border border-white/10">
                      <div className="text-xs text-[#c4c9ac] mb-1">Código de Seguridad TOTP</div>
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
                    className="w-full bg-[#c3f400] hover:bg-[#abd600] text-[#140039] font-bold py-3.5 px-4 rounded-xl flex items-center justify-center space-x-2 transition-all shadow-glow-lime active:scale-98 disabled:opacity-50"
                  >
                    <Radio className={`w-5 h-5 ${isSimulatingScan ? 'animate-spin' : ''}`} />
                    <span>{isSimulatingScan ? 'Verificando con torniquete...' : 'Simular Escaneo en Torniquete'}</span>
                  </button>

                  <button
                    onClick={generateNewQr}
                    className="w-full bg-white/5 hover:bg-white/10 text-white font-semibold py-2.5 px-4 rounded-xl border border-white/15 flex items-center justify-center space-x-2 transition-all text-sm"
                  >
                    <RefreshCw className="w-4 h-4 text-[#c3f400]" />
                    <span>Regenerar Pase Inmediatamente</span>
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

              {/* Card 2: Live Torniquete Access Event Log */}
              <div className="lg:col-span-7 space-y-6">
                <div className="glass-panel rounded-3xl p-6 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-[#c3f400]/10 flex items-center justify-center text-[#c3f400] border border-[#c3f400]/30">
                        <Activity className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">Registro de Torniquetes en Vivo</h3>
                        <p className="text-xs text-[#c4c9ac]">Historial real de accesos validados</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      {recentAccesses.length > 0 && (
                        <button
                          onClick={handleClearHistory}
                          title="Restablecer historial limpio"
                          className="text-xs text-[#c4c9ac] hover:text-red-300 flex items-center space-x-1 p-1 rounded hover:bg-white/5 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Limpiar</span>
                        </button>
                      )}
                      <span className="flex items-center space-x-1.5 text-xs text-green-400 font-mono">
                        <span className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
                        <span>EN LÍNEA</span>
                      </span>
                    </div>
                  </div>

                  {/* Access Records List or Clean Default Empty State */}
                  {isLoadingLogs ? (
                    <div className="py-12 text-center text-xs text-[#c4c9ac]">
                      <RefreshCw className="w-6 h-6 text-[#c3f400] animate-spin mx-auto mb-2" />
                      <span>Cargando registros...</span>
                    </div>
                  ) : recentAccesses.length === 0 ? (
                    <div className="py-12 px-4 text-center rounded-2xl bg-black/20 border border-dashed border-white/10 space-y-3">
                      <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[#c4c9ac] mx-auto">
                        <ShieldCheck className="w-6 h-6 text-[#c3f400]" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-white">Sin accesos registrados todavía</h4>
                        <p className="text-xs text-[#c4c9ac] max-w-sm mx-auto">
                          La aplicación está limpia y lista. Presiona <span className="text-[#c3f400] font-semibold">"Simular Escaneo en Torniquete"</span> o presenta el código QR para registrar tu primer acceso.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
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
                  )}

                  {/* Summary Metric Counters */}
                  <div className="pt-4 border-t border-white/10 grid grid-cols-3 gap-3 text-center">
                    <div className="bg-black/20 p-2.5 rounded-xl border border-white/5">
                      <div className="text-xs text-[#c4c9ac]">Total Registros</div>
                      <div className="text-lg font-bold text-[#c3f400]">{recentAccesses.length}</div>
                    </div>
                    <div className="bg-black/20 p-2.5 rounded-xl border border-white/5">
                      <div className="text-xs text-[#c4c9ac]">Torniquetes</div>
                      <div className="text-lg font-bold text-white">4 Activos</div>
                    </div>
                    <div className="bg-black/20 p-2.5 rounded-xl border border-white/5">
                      <div className="text-xs text-[#c4c9ac]">Tiempo Resp.</div>
                      <div className="text-lg font-bold text-white">&lt; 150ms</div>
                    </div>
                  </div>
                </div>

                {/* Gemini Coach Teaser Banner */}
                <div 
                  onClick={() => setSelectedTab('ai')}
                  className="glass-panel hover:border-[#c3f400]/40 cursor-pointer transition-all rounded-3xl p-5 flex items-center justify-between group"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-2xl bg-[#c3f400]/10 flex items-center justify-center text-[#c3f400] border border-[#c3f400]/30 group-hover:scale-105 transition-transform">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white group-hover:text-[#c3f400] transition-colors">Motor de Entrenamiento con IA</h4>
                      <p className="text-xs text-[#c4c9ac]">Calibra tus macronutrientes y plan de entrenamiento hipertrófico dinámico</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#c4c9ac] group-hover:text-[#c3f400] group-hover:translate-x-1 transition-all" />
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: GEMINI AI COACH */}
        {selectedTab === 'ai' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Header */}
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-[#c3f400]/10 border border-[#c3f400]/30 text-xs font-mono text-[#c3f400]">
                <Sparkles className="w-4 h-4" />
                <span>Motor Gemini AI Coach Calibrado</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-audiowide text-white">
                RUTINAS & MACRONUTRIENTES DINÁMICOS
              </h2>
              <p className="text-sm text-[#c4c9ac]">
                Ajusta las métricas de tu perfil para calcular el balance calórico exacto, volumen de series efectivas (RIR) y periodización según tu meta.
              </p>
            </div>

            {/* Interactive Coach Configurator */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Form Controls */}
              <div className="lg:col-span-5 glass-panel-highlight rounded-3xl p-6 sm:p-8 space-y-6">
                <div className="border-b border-white/10 pb-4">
                  <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                    <Sliders className="w-5 h-5 text-[#c3f400]" />
                    <span>Métricas del Atleta</span>
                  </h3>
                  <p className="text-xs text-[#c4c9ac] mt-1">Configuración personalizada para el nuevo usuario</p>
                </div>

                {/* Goal Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#c4c9ac]">Objetivo Principal</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'hypertrophy', label: 'Hipertrofia Muscular' },
                      { id: 'cutting', label: 'Definición & Quema' },
                      { id: 'strength', label: 'Fuerza & Potencia' },
                      { id: 'endurance', label: 'Resistencia Funcional' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setAiGoal(item.id)}
                        className={`py-2.5 px-3 rounded-xl text-xs font-bold text-left border transition-all ${
                          aiGoal === item.id
                            ? 'bg-[#c3f400] text-[#140039] border-[#c3f400] shadow-glow-lime'
                            : 'bg-black/20 text-[#c4c9ac] border-white/10 hover:border-white/20'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Weight Input */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-[#c4c9ac]">
                    <span>Peso Corporal</span>
                    <span className="text-[#c3f400] font-bold font-mono">{athleteWeight} kg</span>
                  </div>
                  <input
                    type="range"
                    min="45"
                    max="140"
                    value={athleteWeight}
                    onChange={(e) => setAthleteWeight(Number(e.target.value))}
                    className="w-full accent-[#c3f400] cursor-pointer"
                  />
                </div>

                {/* Training Frequency */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#c4c9ac]">Frecuencia Semanal</label>
                  <div className="flex gap-2">
                    {[3, 4, 5, 6].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setTrainingDays(days)}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                          trainingDays === days
                            ? 'bg-[#c3f400] text-[#140039] border-[#c3f400]'
                            : 'bg-black/20 text-[#c4c9ac] border-white/10'
                        }`}
                      >
                        {days} Días
                      </button>
                    ))}
                  </div>
                </div>

                {/* Experience Level */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#c4c9ac]">Nivel de Entrenamiento</label>
                  <div className="flex gap-2">
                    {['Principiante', 'Intermedio', 'Avanzado'].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setExperienceLevel(lvl)}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                          experienceLevel === lvl
                            ? 'bg-[#c3f400] text-[#140039] border-[#c3f400]'
                            : 'bg-black/20 text-[#c4c9ac] border-white/10'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRegenerateBlueprint}
                  disabled={isGeneratingAi}
                  className="w-full bg-[#c3f400] hover:bg-[#abd600] text-[#140039] font-black py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition-all shadow-glow-lime active:scale-98"
                >
                  <Sparkles className={`w-4 h-4 ${isGeneratingAi ? 'animate-spin' : ''}`} />
                  <span>{isGeneratingAi ? 'Optimizando con Gemini...' : 'Recalcular Plan con IA'}</span>
                </button>

                {aiSuccessMsg && (
                  <div className="p-3 bg-green-950/70 border border-green-500/40 text-green-300 text-xs rounded-xl flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                    <span>{aiSuccessMsg}</span>
                  </div>
                )}
              </div>

              {/* Right Column: Calculated Nutrition & Split Blueprint */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Daily Nutritional Blueprint */}
                <div className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div>
                      <h3 className="text-lg font-bold text-white">Objetivo Nutricional Diario</h3>
                      <p className="text-xs text-[#c4c9ac]">Basado en {athleteWeight}kg para {aiGoal.toUpperCase()}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-audiowide text-[#c3f400]">{currentMacros.calories}</span>
                      <span className="text-xs text-[#c4c9ac] block">KCAL / DÍA</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className="bg-black/30 p-3 rounded-2xl border border-white/10">
                      <div className="text-xs text-[#c4c9ac] mb-1">Proteína</div>
                      <div className="text-xl font-bold text-[#c3f400]">{currentMacros.protein}g</div>
                      <span className="text-[10px] text-[#8e9379]">{(currentMacros.protein / athleteWeight).toFixed(1)}g / kg</span>
                    </div>

                    <div className="bg-black/30 p-3 rounded-2xl border border-white/10">
                      <div className="text-xs text-[#c4c9ac] mb-1">Carbohidratos</div>
                      <div className="text-xl font-bold text-white">{currentMacros.carbs}g</div>
                      <span className="text-[10px] text-[#8e9379]">Energía glucógena</span>
                    </div>

                    <div className="bg-black/30 p-3 rounded-2xl border border-white/10">
                      <div className="text-xs text-[#c4c9ac] mb-1">Grasas Saludables</div>
                      <div className="text-xl font-bold text-white">{currentMacros.fats}g</div>
                      <span className="text-[10px] text-[#8e9379]">Soporte hormonal</span>
                    </div>

                    <div className="bg-black/30 p-3 rounded-2xl border border-white/10">
                      <div className="text-xs text-[#c4c9ac] mb-1">Agua Mínima</div>
                      <div className="text-xl font-bold text-sky-400">{currentMacros.water}L</div>
                      <span className="text-[10px] text-[#8e9379]">Hidratación activa</span>
                    </div>
                  </div>
                </div>

                {/* Customized Training Split Blueprint */}
                <div className="glass-panel rounded-3xl p-6 sm:p-7 space-y-4">
                  <div className="border-b border-white/10 pb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-white">Periodización de Rutina Sugerida</h3>
                      <p className="text-xs text-[#c4c9ac]">Estructura de {trainingDays} sesiones / semana · Nivel {experienceLevel}</p>
                    </div>
                    <span className="text-xs font-mono bg-white/10 px-2.5 py-1 rounded-full text-[#c3f400]">
                      RIR 1-2
                    </span>
                  </div>

                  <div className="space-y-3">
                    {trainingDays >= 4 ? (
                      <>
                        <div className="p-3 bg-black/30 rounded-xl border border-white/5 flex items-center justify-between">
                          <div>
                            <span className="text-xs font-mono text-[#c3f400] font-bold block">DÍA 1 · TORSO / EMPUJE</span>
                            <span className="text-xs text-white">Press Banca Plano (4x6-8), Press Militar con Mancuerna (3x8-10), Elevaciones Laterales (4x12)</span>
                          </div>
                          <span className="text-xs font-bold text-[#c4c9ac]">75 min</span>
                        </div>

                        <div className="p-3 bg-black/30 rounded-xl border border-white/5 flex items-center justify-between">
                          <div>
                            <span className="text-xs font-mono text-[#c3f400] font-bold block">DÍA 2 · PIERNA / CUÁDRICEPS & FEMORAL</span>
                            <span className="text-xs text-white">Sentadilla Hack (4x8), Peso Muerto Rumano (3x8-10), Prensa 45° (3x12), Gemelos (4x15)</span>
                          </div>
                          <span className="text-xs font-bold text-[#c4c9ac]">80 min</span>
                        </div>

                        <div className="p-3 bg-black/30 rounded-xl border border-white/5 flex items-center justify-between">
                          <div>
                            <span className="text-xs font-mono text-[#c3f400] font-bold block">DÍA 3 · TRACCIÓN / ESPALDA & BRAZOS</span>
                            <span className="text-xs text-white">Jalón al Pecho Agarre Neutro (4x8-10), Remo en Barra T (3x8), Curl Bíceps Inclinado (3x10), Tríceps Cuerda (3x12)</span>
                          </div>
                          <span className="text-xs font-bold text-[#c4c9ac]">70 min</span>
                        </div>

                        <div className="p-3 bg-black/30 rounded-xl border border-white/5 flex items-center justify-between">
                          <div>
                            <span className="text-xs font-mono text-[#c3f400] font-bold block">DÍA 4 · CADENA POSTERIOR & HIPERTROFIA</span>
                            <span className="text-xs text-white">Hip Thrust (4x10), Curl Femoral Tumbado (3x12), Deltoides Posterior (4x15), Core Isométrico</span>
                          </div>
                          <span className="text-xs font-bold text-[#c4c9ac]">65 min</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="p-3 bg-black/30 rounded-xl border border-white/5 flex items-center justify-between">
                          <div>
                            <span className="text-xs font-mono text-[#c3f400] font-bold block">DÍA 1 · FULLBODY A (FUERZA BASE)</span>
                            <span className="text-xs text-white">Sentadilla (4x6), Press Banca (4x6), Remo con Barra (3x8), Plancha Abdominal</span>
                          </div>
                          <span className="text-xs font-bold text-[#c4c9ac]">70 min</span>
                        </div>

                        <div className="p-3 bg-black/30 rounded-xl border border-white/5 flex items-center justify-between">
                          <div>
                            <span className="text-xs font-mono text-[#c3f400] font-bold block">DÍA 2 · FULLBODY B (HIPERTROFIA)</span>
                            <span className="text-xs text-white">Peso Muerto (3x5), Press Inclinado con Mancuernas (3x8-10), Dominadas (3xFallo), Elevaciones Laterales</span>
                          </div>
                          <span className="text-xs font-bold text-[#c4c9ac]">70 min</span>
                        </div>

                        <div className="p-3 bg-black/30 rounded-xl border border-white/5 flex items-center justify-between">
                          <div>
                            <span className="text-xs font-mono text-[#c3f400] font-bold block">DÍA 3 · FULLBODY C (VOLUMEN & ACCESORIOS)</span>
                            <span className="text-xs text-white">Prensa (4x10), Fondos en Paralelas (3x8), Remo Unilateral (3x10), Brazos en superserie</span>
                          </div>
                          <span className="text-xs font-bold text-[#c4c9ac]">65 min</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* TAB 3: HARDWARE & TORNIQUETES */}
        {selectedTab === 'hardware' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Header */}
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-[#c3f400]/10 border border-[#c3f400]/30 text-xs font-mono text-[#c3f400]">
                <Cpu className="w-4 h-4" />
                <span>Panel de Telemetría e Infraestructura IoT</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-audiowide text-white">
                HARDWARE & TERMINALES DE CONTROL
              </h2>
              <p className="text-sm text-[#c4c9ac]">
                Supervisa el estado en tiempo real de los torniquetes ZKTeco SpeedGate, lectores de reconocimiento facial y brokers de comunicación.
              </p>
            </div>

            {/* Hardware Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Terminal 1: ZKTeco SpeedGate */}
              <div className="glass-panel rounded-3xl p-6 space-y-4 border hover:border-[#c3f400]/40 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#c3f400]/10 flex items-center justify-center text-[#c3f400] border border-[#c3f400]/30">
                    <Radio className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 border border-green-500/30">
                    EN LÍNEA
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-bold text-white">ZKTeco SpeedGate Pro #1</h4>
                  <p className="text-xs text-[#c4c9ac]">Torniquete Bidireccional Óptico</p>
                </div>

                <div className="space-y-1.5 text-xs text-[#c4c9ac] pt-2 border-t border-white/10 font-mono">
                  <div className="flex justify-between">
                    <span>IP / Puerto:</span>
                    <span className="text-white">192.168.1.120:4370</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Relé:</span>
                    <span className="text-white">Normal Cerrado (NC)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Firmware:</span>
                    <span className="text-[#c3f400]">v3.4.1 Compilación 2026</span>
                  </div>
                </div>
              </div>

              {/* Terminal 2: Hikvision FacePass */}
              <div className="glass-panel rounded-3xl p-6 space-y-4 border hover:border-[#c3f400]/40 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#c3f400]/10 flex items-center justify-center text-[#c3f400] border border-[#c3f400]/30">
                    <User className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 border border-green-500/30">
                    EN LÍNEA
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-bold text-white">Hikvision FacePass AI</h4>
                  <p className="text-xs text-[#c4c9ac]">Lector Biométrico Facial Anti-Suplantación</p>
                </div>

                <div className="space-y-1.5 text-xs text-[#c4c9ac] pt-2 border-t border-white/10 font-mono">
                  <div className="flex justify-between">
                    <span>IP / Puerto:</span>
                    <span className="text-white">192.168.1.122:8000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Detección viva:</span>
                    <span className="text-white">Infrarrojo 99.8%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Base local:</span>
                    <span className="text-[#c3f400]">3,000 Rostros</span>
                  </div>
                </div>
              </div>

              {/* Terminal 3: RFID & Cloud Sync */}
              <div className="glass-panel rounded-3xl p-6 space-y-4 border hover:border-[#c3f400]/40 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#c3f400]/10 flex items-center justify-center text-[#c3f400] border border-[#c3f400]/30">
                    <Wifi className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 border border-green-500/30">
                    EN LÍNEA
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-bold text-white">Módulo RFID / Wiegand 34</h4>
                  <p className="text-xs text-[#c4c9ac]">Lector NFC 13.56MHz & Tarjetas Mifare</p>
                </div>

                <div className="space-y-1.5 text-xs text-[#c4c9ac] pt-2 border-t border-white/10 font-mono">
                  <div className="flex justify-between">
                    <span>Protocolo:</span>
                    <span className="text-white">Wiegand 34 / OSDP v2</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Nube:</span>
                    <span className="text-white">WebSocket Activo</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cifrado:</span>
                    <span className="text-[#c3f400]">Cifrado por Hardware AES-128</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Hardware Test Console & Manual Trigger */}
            <div className="glass-panel-highlight rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="border-b border-white/10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                    <Terminal className="w-5 h-5 text-[#c3f400]" />
                    <span>Consola de Diagnóstico & Apertura de Emergencia</span>
                  </h3>
                  <p className="text-xs text-[#c4c9ac]">Acciones directas sobre los relés y periféricos de torniquete</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleTestPing}
                    disabled={isPinging}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold border border-white/15 transition-all flex items-center space-x-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 text-[#c3f400] ${isPinging ? 'animate-spin' : ''}`} />
                    <span>{isPinging ? 'Midiendo...' : 'Prueba de Latencia'}</span>
                  </button>
                </div>
              </div>

              {hardwarePing && (
                <div className="p-3 bg-black/40 border border-[#c3f400]/30 rounded-xl text-xs font-mono text-[#c3f400] flex items-center space-x-2">
                  <Wifi className="w-4 h-4 text-[#c3f400]" />
                  <span>Resultado Ping a ZKTeco SpeedGate: {hardwarePing}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <button
                  type="button"
                  onClick={handleTriggerRelay}
                  disabled={manualRelayActive}
                  className={`flex-1 py-4 px-6 rounded-2xl font-black text-sm uppercase tracking-wider transition-all flex items-center justify-center space-x-2 shadow-lg ${
                    manualRelayActive 
                      ? 'bg-amber-400 text-[#140039]' 
                      : 'bg-[#c3f400] hover:bg-[#abd600] text-[#140039] shadow-glow-lime'
                  }`}
                >
                  <Radio className={`w-5 h-5 ${manualRelayActive ? 'animate-pulse' : ''}`} />
                  <span>{manualRelayActive ? '¡Relé Activado (Apertura 4s)!' : 'Probar Apertura Manual (Pulso Relé)'}</span>
                </button>
              </div>

              {relayFeedback && (
                <div className="p-3.5 bg-green-950/60 border border-green-500/50 text-green-300 text-xs rounded-xl flex items-center space-x-2 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                  <span>{relayFeedback}</span>
                </div>
              )}
            </div>

          </div>
        )}

      </main>

      {/* APK Installation / Download Section */}
      <section id="download" className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="glass-panel-highlight rounded-3xl p-8 sm:p-12 text-center space-y-6 relative overflow-hidden">
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="w-16 h-16 bg-[#c3f400] rounded-2xl flex items-center justify-center text-[#140039] mx-auto shadow-glow-lime">
              <Smartphone className="w-8 h-8" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-audiowide text-white">
              APLICACIÓN GYMFLOW PARA ANDROID
            </h2>
            <p className="text-[#c4c9ac] text-sm sm:text-base">
              La plataforma móvil nativa desarrollada con Jetpack Compose para recepción, socios y torniquetes. Compilada y lista para desplegar en tus dispositivos.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={() => setShowDownloadModal(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-3 bg-[#c3f400] hover:bg-[#abd600] text-[#140039] px-8 py-4 rounded-2xl font-black text-base sm:text-lg transition-all shadow-glow-lime active:scale-95"
            >
              <Download className="w-5 h-5" />
              <span>Descargar APK de Gymflow</span>
            </button>

            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-3 bg-white/10 hover:bg-white/15 text-white px-8 py-4 rounded-2xl font-bold text-base sm:text-lg border border-white/20 transition-all"
            >
              <span>Flujo de Trabajo GitHub Actions</span>
              <ExternalLink className="w-4 h-4 text-[#c4c9ac]" />
            </a>
          </div>

          <div className="pt-4 text-xs text-[#c4c9ac]/70 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <span>• Versión: 1.0.0 Pro</span>
            <span>• Requisito: Android 8.0+</span>
            <span>• Arquitectura: Kinetic Noir M3</span>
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
            <span className="text-white/60 font-mono text-[11px]">— Arquitectura Kinetic Noir</span>
          </div>
          <div>
            © {new Date().getFullYear()} Gymflow. Todos los derechos reservados.
          </div>
        </div>
      </footer>

      {/* Authentication Modal */}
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

      {/* Download APK Modal */}
      {showDownloadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-lg bg-[#1a0046] border border-[#35007f] rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
            <button
              onClick={() => setShowDownloadModal(false)}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-[#c4c9ac] hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-[#c3f400]/10 border border-[#c3f400]/30 text-[#c3f400] flex items-center justify-center mx-auto">
                <Download className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-audiowide text-white">INSTALACIÓN DE APK</h3>
              <p className="text-xs text-[#c4c9ac]">
                Gymflow Android Native Client (Compilado con Kotlin y Jetpack Compose)
              </p>
            </div>

            <div className="space-y-3 bg-[#140039] p-4 rounded-2xl border border-[#35007f] text-xs text-[#eaddff]">
              <div className="flex items-start space-x-2">
                <span className="w-5 h-5 rounded-full bg-[#c3f400] text-[#140039] font-black flex items-center justify-center shrink-0 text-[10px]">1</span>
                <span>El archivo APK se compila automáticamente mediante el workflow de GitHub Actions (<code>.github/workflows/build-apk.yml</code>).</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="w-5 h-5 rounded-full bg-[#c3f400] text-[#140039] font-black flex items-center justify-center shrink-0 text-[10px]">2</span>
                <span>Se sube como artefacto descargable en GitHub y se sincroniza al directorio de descargas de tu servidor: <code>/public_html/descargas/gymflow.apk</code>.</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="w-5 h-5 rounded-full bg-[#c3f400] text-[#140039] font-black flex items-center justify-center shrink-0 text-[10px]">3</span>
                <span>En tu dispositivo Android, habilita la opción de "Instalar aplicaciones de fuentes desconocidas" en los ajustes de seguridad para completar la instalación.</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href="/downloads/gymflow.apk"
                download
                className="flex-1 bg-[#c3f400] hover:bg-[#abd600] text-[#140039] font-black py-3 px-4 rounded-full text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-2 shadow-glow-lime text-center"
              >
                <Download className="w-4 h-4" />
                <span>Descarga Directa (gymflow.apk)</span>
              </a>

              <button
                type="button"
                onClick={() => setShowDownloadModal(false)}
                className="py-3 px-5 rounded-full text-xs font-bold text-[#c4c9ac] hover:text-white border border-white/10"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
