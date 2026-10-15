import React, { useState } from 'react';
import { 
  Activity, 
  Users, 
  ShieldCheck, 
  Zap, 
  Radio, 
  Cpu, 
  Clock, 
  Dumbbell, 
  Flame, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowUpRight, 
  TrendingUp, 
  Sparkles, 
  QrCode, 
  Smartphone, 
  RefreshCw, 
  ChevronRight, 
  BarChart3, 
  Layers, 
  Sliders, 
  Bell,
  DoorOpen,
  Calendar,
  Check,
  UserCheck
} from 'lucide-react';

export default function GymDashboard({
  user,
  recentAccesses = [],
  onNavigateTab,
  onSimulateScan,
  isSimulatingScan,
  onTriggerRelay,
  manualRelayActive,
  onOpenAuthModal,
  onOpenDownloadModal
}) {
  // Estado local para filtros rápidos y simulación de variación de aforo
  const [activeZoneFilter, setActiveZoneFilter] = useState('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [manualCountDelta, setManualCountDelta] = useState(0);
  const [quickActionNotice, setQuickActionNotice] = useState(null);

  // Capacidad y aforo calculados
  const maxCapacity = 220;
  const baseOccupancy = 142 + manualCountDelta + (recentAccesses.length > 0 ? Math.min(recentAccesses.length, 15) : 0);
  const currentOccupancy = Math.min(Math.max(baseOccupancy, 12), maxCapacity);
  const occupancyPercentage = Math.round((currentOccupancy / maxCapacity) * 100);

  // Desglose por zonas del gimnasio
  const gymZones = [
    {
      id: 'musculacion',
      name: 'Sala de Musculación & Peso Libre',
      current: 58 + Math.round(manualCountDelta * 0.4),
      max: 80,
      coach: 'Coach Marcos / Elena',
      status: 'Alta Demanda',
      statusColor: 'text-amber-400',
      badgeBg: 'bg-amber-400/10 border-amber-400/30'
    },
    {
      id: 'cardio',
      name: 'Zona Cardiovascular & Cintas Hi-Tech',
      current: 28 + Math.round(manualCountDelta * 0.2),
      max: 60,
      coach: 'Monitor Virtual AI',
      status: 'Nivel Óptimo',
      statusColor: 'text-[#c3f400]',
      badgeBg: 'bg-[#c3f400]/10 border-[#c3f400]/30'
    },
    {
      id: 'cross',
      name: 'Cross Training Box & Funcional',
      current: 34 + Math.round(manualCountDelta * 0.25),
      max: 50,
      coach: 'Coach Alex (WOD en curso)',
      status: 'Clase Activa',
      statusColor: 'text-cyan-400',
      badgeBg: 'bg-cyan-400/10 border-cyan-400/30'
    },
    {
      id: 'movilidad',
      name: 'Estudio de Movilidad, Pilates & Yoga',
      current: 12 + Math.round(manualCountDelta * 0.1),
      max: 20,
      coach: 'Coach Sofía',
      status: 'Disponible',
      statusColor: 'text-green-400',
      badgeBg: 'bg-green-400/10 border-green-400/30'
    },
    {
      id: 'wellness',
      name: 'Área Wellness & Sauna de Recuperación',
      current: 10 + Math.round(manualCountDelta * 0.05),
      max: 25,
      coach: 'Acceso Libre Socios Pro',
      status: 'Disponible',
      statusColor: 'text-green-400',
      badgeBg: 'bg-green-400/10 border-green-400/30'
    }
  ];

  // Curva de afluencia por horas del día (06:00 a 22:00)
  const hourlyFlow = [
    { hour: '06:00', load: 24, isCurrent: false },
    { hour: '07:00', load: 68, isCurrent: false },
    { hour: '08:00', load: 82, isCurrent: false },
    { hour: '09:00', load: 55, isCurrent: false },
    { hour: '11:00', load: 42, isCurrent: false },
    { hour: '13:00', load: 58, isCurrent: false },
    { hour: '15:00', load: 48, isCurrent: false },
    { hour: '17:00', load: 74, isCurrent: false },
    { hour: '18:00', load: 92, isCurrent: true }, // Hora pico actual
    { hour: '19:30', load: 96, isCurrent: false },
    { hour: '21:00', load: 60, isCurrent: false },
    { hour: '22:00', load: 22, isCurrent: false }
  ];

  // Clases y actividades de la jornada
  const upcomingClasses = [
    {
      time: '18:00',
      title: 'Spinning Hiper-Cadencia',
      room: 'Sala Ciclo 2',
      coach: 'Coach Marco',
      attendees: 20,
      capacity: 20,
      isFull: true
    },
    {
      time: '19:15',
      title: 'Fuerza RIR & Hipertrofia',
      room: 'Zona Peso Libre',
      coach: 'Coach Elena',
      attendees: 15,
      capacity: 18,
      isFull: false
    },
    {
      time: '20:30',
      title: 'HIIT Funcional Kinetic',
      room: 'Cross Box',
      coach: 'Coach Alex',
      attendees: 11,
      capacity: 15,
      isFull: false
    }
  ];

  const handleRefreshData = () => {
    setIsRefreshing(true);
    setManualCountDelta(prev => (prev >= 6 ? -3 : prev + 2));
    setQuickActionNotice('Métricas de aforo y sensores ZKTeco sincronizados con la nube.');
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
    setTimeout(() => {
      setQuickActionNotice(null);
    }, 4000);
  };

  const handleQuickScan = () => {
    if (onSimulateScan) {
      onSimulateScan();
      setQuickActionNotice('¡Pase validado exitosamente en Torniquete #1!');
      setTimeout(() => setQuickActionNotice(null), 3500);
    }
  };

  const handleQuickRelay = () => {
    if (onTriggerRelay) {
      onTriggerRelay();
      setQuickActionNotice('Pulso de apertura de relé enviado a torniquete principal.');
      setTimeout(() => setQuickActionNotice(null), 3500);
    }
  };

  const filteredZones = activeZoneFilter === 'all' 
    ? gymZones 
    : gymZones.filter(z => z.id === activeZoneFilter);

  return (
    <div className="space-y-8 animate-fadeIn" data-testid="gym_dashboard">
      
      {/* Header del Dashboard */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-[#c3f400]/10 border border-[#c3f400]/30 text-xs font-mono text-[#c3f400] mb-2">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            <span>CENTRO DE MANDO EN TIEMPO REAL · GYMFLOW OS</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-audiowide font-normal text-white tracking-tight">
            PANEL DE CONTROL <span className="text-[#c3f400]">PRINCIPAL</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#c4c9ac] mt-1">
            Sede Central · Club Olímpico | {user ? `Sesión de ${user.email}` : 'Vista de Administrador & Socio'}
          </p>
        </div>

        {/* Acciones de Cabecera */}
        <div className="flex items-center space-x-3">
          <button
            onClick={handleRefreshData}
            disabled={isRefreshing}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 text-xs font-semibold flex items-center space-x-2 transition-all active:scale-95"
            title="Sincronizar telemetría"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#c3f400] ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Actualizando...' : 'Actualizar'}</span>
          </button>

          <button
            onClick={handleQuickScan}
            disabled={isSimulatingScan}
            className="px-4 py-2 rounded-xl bg-[#c3f400] hover:bg-[#abd600] text-[#140039] text-xs font-black flex items-center space-x-2 transition-all shadow-glow-lime active:scale-95"
          >
            <Radio className={`w-3.5 h-3.5 ${isSimulatingScan ? 'animate-spin' : ''}`} />
            <span>{isSimulatingScan ? 'Validando...' : 'Acceso Rápido'}</span>
          </button>
        </div>
      </div>

      {/* Notificación de Acción Rápida */}
      {quickActionNotice && (
        <div className="p-3.5 rounded-2xl bg-green-950/70 border border-green-500/50 text-green-300 text-xs flex items-center justify-between shadow-lg animate-fadeIn">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
            <span>{quickActionNotice}</span>
          </div>
          <button 
            onClick={() => setQuickActionNotice(null)}
            className="text-green-300 hover:text-white text-xs underline font-mono"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Grid de Métricas Principales (KPIs) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        
        {/* KPI 1: Aforo General en Tiempo Real */}
        <div className="glass-panel-highlight rounded-3xl p-5 sm:p-6 space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#c4c9ac] uppercase tracking-wider">Aforo en Vivo</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#c3f400] text-[#140039] text-[10px] font-black uppercase">
              {occupancyPercentage}% Ocupado
            </span>
          </div>

          <div className="flex items-baseline space-x-2">
            <span className="text-3xl sm:text-4xl font-audiowide text-white">{currentOccupancy}</span>
            <span className="text-xs font-mono text-[#c4c9ac]">/ {maxCapacity} socios</span>
          </div>

          {/* Barra de progreso de aforo */}
          <div className="w-full bg-black/40 h-2 rounded-full overflow-hidden border border-white/10">
            <div 
              className="bg-[#c3f400] h-full rounded-full transition-all duration-500 shadow-[0_0_8px_#c3f400]"
              style={{ width: `${occupancyPercentage}%` }}
            />
          </div>

          <div className="flex justify-between text-[11px] text-[#c4c9ac] pt-1">
            <span className="text-green-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
              Flujo Seguro
            </span>
            <span>{maxCapacity - currentOccupancy} plazas libres</span>
          </div>
        </div>

        {/* KPI 2: Accesos Validados Hoy */}
        <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#c4c9ac] uppercase tracking-wider">Accesos Hoy</span>
            <div className="w-8 h-8 rounded-xl bg-[#c3f400]/10 flex items-center justify-center text-[#c3f400] border border-[#c3f400]/20">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-baseline space-x-2">
            <span className="text-3xl sm:text-4xl font-audiowide text-[#c3f400]">
              {248 + recentAccesses.length}
            </span>
            <span className="text-xs text-green-400 font-semibold flex items-center">
              +14% <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>

          <p className="text-xs text-[#c4c9ac]">
            98.6% tasa de paso biométrico facial y QR sin demoras
          </p>

          <div className="text-[11px] font-mono text-[#8e9379] pt-1 border-t border-white/5 flex justify-between">
            <span>Último acceso:</span>
            <span className="text-white font-bold">
              {recentAccesses[0]?.user || 'Socio Verificado'}
            </span>
          </div>
        </div>

        {/* KPI 3: Terminales & Torniquetes */}
        <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#c4c9ac] uppercase tracking-wider">Hardware Torniquetes</span>
            <span className="flex items-center space-x-1 text-[11px] text-green-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
              <span>100% ONLINE</span>
            </span>
          </div>

          <div className="flex items-baseline space-x-2">
            <span className="text-3xl sm:text-4xl font-audiowide text-white">4 / 4</span>
            <span className="text-xs text-[#c4c9ac]">SpeedGates</span>
          </div>

          <p className="text-xs text-[#c4c9ac]">
            ZKTeco SpeedGate Pro + Hikvision FacePass conectados
          </p>

          <div className="text-[11px] font-mono text-[#8e9379] pt-1 border-t border-white/5 flex justify-between">
            <span>Latencia relé:</span>
            <span className="text-[#c3f400] font-bold">&lt; 115ms</span>
          </div>
        </div>

        {/* KPI 4: Socios Activos & Planes IA */}
        <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#c4c9ac] uppercase tracking-wider">Membresías & IA</span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-300 border border-purple-500/30">
              <Sparkles className="w-4 h-4 text-[#c3f400]" />
            </div>
          </div>

          <div className="flex items-baseline space-x-2">
            <span className="text-3xl sm:text-4xl font-audiowide text-white">485</span>
            <span className="text-xs text-[#c3f400] font-semibold">Socios Activos</span>
          </div>

          <p className="text-xs text-[#c4c9ac]">
            86 socios entrenando con periodización inteligente Gemini
          </p>

          <div className="text-[11px] font-mono text-[#8e9379] pt-1 border-t border-white/5 flex justify-between">
            <span>Retención mensual:</span>
            <span className="text-white font-bold">96.4%</span>
          </div>
        </div>

      </div>

      {/* FILA DE ACCESOS RÁPIDOS A FUNCIONES DE GESTIÓN */}
      <div className="glass-panel rounded-3xl p-6 sm:p-7 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#c3f400]/10 flex items-center justify-center text-[#c3f400] border border-[#c3f400]/30">
              <Zap className="w-4 h-4" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white">
              Acceso Rápido a Funciones de Gestión
            </h3>
          </div>
          <span className="text-xs font-mono text-[#c4c9ac]">ACCIONES DIRECTAS</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          
          {/* Quick Action 1: Validar / Simular Pase */}
          <button
            onClick={handleQuickScan}
            disabled={isSimulatingScan}
            className="p-3.5 rounded-2xl bg-black/30 hover:bg-[#c3f400]/10 border border-white/10 hover:border-[#c3f400]/40 flex flex-col items-center text-center space-y-2 transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-white/5 group-hover:bg-[#c3f400] group-hover:text-[#140039] flex items-center justify-center text-[#c3f400] transition-colors">
              <Radio className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-white group-hover:text-[#c3f400] transition-colors">
              Validar Acceso
            </span>
            <span className="text-[10px] text-[#c4c9ac]">Torniquete #1</span>
          </button>

          {/* Quick Action 2: Pase QR Dinámico */}
          <button
            onClick={() => onNavigateTab && onNavigateTab('overview')}
            className="p-3.5 rounded-2xl bg-black/30 hover:bg-[#c3f400]/10 border border-white/10 hover:border-[#c3f400]/40 flex flex-col items-center text-center space-y-2 transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-white/5 group-hover:bg-[#c3f400] group-hover:text-[#140039] flex items-center justify-center text-[#c3f400] transition-colors">
              <QrCode className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-white group-hover:text-[#c3f400] transition-colors">
              Pase Digital QR
            </span>
            <span className="text-[10px] text-[#c4c9ac]">Credencial Viva</span>
          </button>

          {/* Quick Action 3: Motor Gemini AI */}
          <button
            onClick={() => onNavigateTab && onNavigateTab('ai')}
            className="p-3.5 rounded-2xl bg-black/30 hover:bg-[#c3f400]/10 border border-white/10 hover:border-[#c3f400]/40 flex flex-col items-center text-center space-y-2 transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-white/5 group-hover:bg-[#c3f400] group-hover:text-[#140039] flex items-center justify-center text-[#c3f400] transition-colors">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-white group-hover:text-[#c3f400] transition-colors">
              Gemini AI Coach
            </span>
            <span className="text-[10px] text-[#c4c9ac]">Rutina & Dieta</span>
          </button>

          {/* Quick Action 4: Hardware & Relés */}
          <button
            onClick={() => onNavigateTab && onNavigateTab('hardware')}
            className="p-3.5 rounded-2xl bg-black/30 hover:bg-[#c3f400]/10 border border-white/10 hover:border-[#c3f400]/40 flex flex-col items-center text-center space-y-2 transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-white/5 group-hover:bg-[#c3f400] group-hover:text-[#140039] flex items-center justify-center text-[#c3f400] transition-colors">
              <Cpu className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-white group-hover:text-[#c3f400] transition-colors">
              Hardware & IoT
            </span>
            <span className="text-[10px] text-[#c4c9ac]">Telemetría ZKTeco</span>
          </button>

          {/* Quick Action 5: Apertura de Emergencia */}
          <button
            onClick={handleQuickRelay}
            disabled={manualRelayActive}
            className={`p-3.5 rounded-2xl border flex flex-col items-center text-center space-y-2 transition-all group ${
              manualRelayActive 
                ? 'bg-amber-500/20 border-amber-400' 
                : 'bg-black/30 hover:bg-amber-400/10 border-white/10 hover:border-amber-400/40'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-white/5 group-hover:bg-amber-400 group-hover:text-[#140039] flex items-center justify-center text-amber-300 transition-colors">
              <DoorOpen className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">
              {manualRelayActive ? 'Relé Activo' : 'Pulso Relé'}
            </span>
            <span className="text-[10px] text-[#c4c9ac]">Apertura 4s</span>
          </button>

          {/* Quick Action 6: Descargar App Nativa */}
          <button
            onClick={() => onOpenDownloadModal && onOpenDownloadModal()}
            className="p-3.5 rounded-2xl bg-black/30 hover:bg-[#c3f400]/10 border border-white/10 hover:border-[#c3f400]/40 flex flex-col items-center text-center space-y-2 transition-all group"
          >
            <div className="w-10 h-10 rounded-xl bg-white/5 group-hover:bg-[#c3f400] group-hover:text-[#140039] flex items-center justify-center text-[#c3f400] transition-colors">
              <Smartphone className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-white group-hover:text-[#c3f400] transition-colors">
              App Android APK
            </span>
            <span className="text-[10px] text-[#c4c9ac]">Descargar v1.0</span>
          </button>

        </div>
      </div>

      {/* Grid Central: Desglose por Zonas + Curva de Afluencia Horaria */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Columna Izquierda (7 cols): Estado de Aforo por Zonas */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                <Dumbbell className="w-5 h-5 text-[#c3f400]" />
                <span>Ocupación en Vivo por Salas & Zonas</span>
              </h3>
              <p className="text-xs text-[#c4c9ac] mt-0.5">Sensores de paso óptico y reconocimiento de presencia</p>
            </div>

            {/* Filtros de Sala */}
            <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0">
              <button
                onClick={() => setActiveZoneFilter('all')}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  activeZoneFilter === 'all' 
                    ? 'bg-[#c3f400] text-[#140039]' 
                    : 'bg-white/5 text-[#c4c9ac] hover:text-white'
                }`}
              >
                Todas
              </button>
              <button
                onClick={() => setActiveZoneFilter('musculacion')}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  activeZoneFilter === 'musculacion' 
                    ? 'bg-[#c3f400] text-[#140039]' 
                    : 'bg-white/5 text-[#c4c9ac] hover:text-white'
                }`}
              >
                Musculación
              </button>
              <button
                onClick={() => setActiveZoneFilter('cross')}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  activeZoneFilter === 'cross' 
                    ? 'bg-[#c3f400] text-[#140039]' 
                    : 'bg-white/5 text-[#c4c9ac] hover:text-white'
                }`}
              >
                Cross Box
              </button>
            </div>
          </div>

          {/* Lista de Salas */}
          <div className="space-y-4">
            {filteredZones.map((zone) => {
              const zonePct = Math.round((zone.current / zone.max) * 100);
              return (
                <div 
                  key={zone.id}
                  className="bg-black/30 rounded-2xl p-4 border border-white/5 hover:border-white/15 transition-all space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold text-white flex items-center space-x-2">
                        <span>{zone.name}</span>
                      </div>
                      <span className="text-xs text-[#8e9379]">{zone.coach}</span>
                    </div>

                    <div className="text-right">
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${zone.badgeBg} ${zone.statusColor}`}>
                        {zone.status}
                      </span>
                      <div className="text-xs font-mono text-white mt-1">
                        <span className="text-[#c3f400] font-bold">{zone.current}</span> / {zone.max}
                      </div>
                    </div>
                  </div>

                  {/* Barra de progreso de la sala */}
                  <div className="w-full bg-black/40 h-2 rounded-full overflow-hidden border border-white/10">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        zonePct >= 70 ? 'bg-amber-400' : 'bg-[#c3f400]'
                      }`}
                      style={{ width: `${Math.min(zonePct, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Banner de Optimización de Espacios */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-[#c3f400]/10 flex items-center justify-center text-[#c3f400] border border-[#c3f400]/20">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Recomendación Dinámica de Flujo</h4>
                <p className="text-[11px] text-[#c4c9ac]">
                  La Sala de Musculación se encuentra al 72%. Sugerir Zona Cardio o Movilidad para calentamiento activo.
                </p>
              </div>
            </div>
            <button
              onClick={() => onNavigateTab && onNavigateTab('ai')}
              className="text-xs text-[#c3f400] font-bold hover:underline shrink-0 ml-2"
            >
              Ver Plan IA
            </button>
          </div>
        </div>

        {/* Columna Derecha (5 cols): Curva Horaria y Próximas Clases */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Card: Curva de Afluencia Horaria */}
          <div className="glass-panel rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2">
                <BarChart3 className="w-4 h-4 text-[#c3f400]" />
                <h3 className="text-base font-bold text-white">Curva de Afluencia Diaria</h3>
              </div>
              <span className="text-[11px] font-mono text-[#c3f400]">Pico 18:00 - 20:30</span>
            </div>

            <p className="text-xs text-[#c4c9ac]">
              Distribución de concurrencia en tiempo real a lo largo del horario operativo (06:00 a 22:00 h).
            </p>

            {/* Visualización de barras por hora */}
            <div className="pt-4 flex items-end justify-between gap-1 h-36 border-b border-white/10 pb-2">
              {hourlyFlow.map((item, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1 group relative">
                  {/* Tooltip con valor exacto */}
                  <div className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity bg-black text-[#c3f400] text-[10px] font-mono px-1.5 py-0.5 rounded border border-white/20 whitespace-nowrap z-10 pointer-events-none">
                    {item.load}% aforo
                  </div>

                  <div className="w-full bg-white/5 rounded-t-sm h-full flex items-end">
                    <div 
                      className={`w-full rounded-t-sm transition-all duration-300 ${
                        item.isCurrent 
                          ? 'bg-[#c3f400] shadow-[0_0_10px_#c3f400]' 
                          : 'bg-white/20 group-hover:bg-white/40'
                      }`}
                      style={{ height: `${item.load}%` }}
                    />
                  </div>
                  <span className={`text-[9px] font-mono ${item.isCurrent ? 'text-[#c3f400] font-bold' : 'text-[#8e9379]'}`}>
                    {item.hour.split(':')[0]}h
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#c4c9ac] pt-1">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#c3f400]" />
                Hora Actual (18:00)
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-white/20" />
                Histórico Promedio
              </span>
            </div>
          </div>

          {/* Card: Clases Dirigidas del Día */}
          <div className="glass-panel rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-[#c3f400]" />
                <h3 className="text-base font-bold text-white">Sesiones & Clases de Hoy</h3>
              </div>
              <span className="text-[11px] font-mono text-green-400">EN CURSO</span>
            </div>

            <div className="space-y-3">
              {upcomingClasses.map((cls, i) => (
                <div 
                  key={i}
                  className="bg-black/30 rounded-xl p-3.5 border border-white/5 flex items-center justify-between hover:border-white/15 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-xs font-bold text-[#c3f400] bg-white/5 px-2 py-0.5 rounded">
                        {cls.time}
                      </span>
                      <h4 className="text-xs sm:text-sm font-bold text-white">{cls.title}</h4>
                    </div>
                    <p className="text-[11px] text-[#c4c9ac]">{cls.room} · {cls.coach}</p>
                  </div>

                  <div className="text-right">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      cls.isFull 
                        ? 'bg-red-500/10 text-red-400 border border-red-500/30' 
                        : 'bg-green-500/10 text-green-400 border border-green-500/30'
                    }`}>
                      {cls.isFull ? 'Completo' : `${cls.attendees}/${cls.capacity}`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Alertas del Sistema & Resumen Operativo */}
      <div className="glass-panel rounded-3xl p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center space-x-3.5">
            <div className="w-10 h-10 rounded-2xl bg-[#c3f400]/10 flex items-center justify-center text-[#c3f400] border border-[#c3f400]/30 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">
                Infraestructura Biométrica y Torniquetes Verificada
              </h4>
              <p className="text-xs text-[#c4c9ac] mt-0.5">
                Protocolo Wiegand 34 cifrado con AES-128 activo en los 4 terminales SpeedGate. Conexión a Firebase Firestore sincronizada.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <button
              onClick={() => onNavigateTab && onNavigateTab('overview')}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 text-xs font-bold transition-all flex items-center space-x-1.5"
            >
              <span>Ver Historial de Accesos</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#c3f400]" />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
