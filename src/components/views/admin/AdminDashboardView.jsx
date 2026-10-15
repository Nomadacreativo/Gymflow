import React, { useState } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  Activity, 
  CreditCard, 
  ShieldCheck, 
  Clock, 
  Dumbbell, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight, 
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Cpu
} from 'lucide-react';
import { useRole } from '../../../context/RoleContext';

export default function AdminDashboardView({ recentAccesses = [] }) {
  const { setActiveView } = useRole();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState('month'); // 'today' | 'week' | 'month'

  const maxCapacity = 220;
  const currentOccupancy = 142 + Math.min(recentAccesses.length, 10);
  const occupancyPercentage = Math.round((currentOccupancy / maxCapacity) * 100);

  // Métricas financieras exclusivas de Administrador / Dueño
  const financialMetrics = {
    mrr: '$14,850',
    mrrGrowth: '+12.4%',
    arrProjected: '$178,200',
    activeSubscribers: 348,
    churnRate: '1.8%',
    averageRevenuePerUser: '$42.67',
    todayRevenue: '$1,280',
    pendingPayments: 4
  };

  const gymZones = [
    { name: 'Sala Musculación & Peso Libre', current: 58, max: 80, pct: 72, color: 'text-amber-400', bar: 'bg-amber-400' },
    { name: 'Cardio & Cintas Inteligentes', current: 28, max: 60, pct: 46, color: 'text-[#CCFF00]', bar: 'bg-[#CCFF00]' },
    { name: 'Cross Training Box', current: 34, max: 50, pct: 68, color: 'text-[#00E5FF]', bar: 'bg-[#00E5FF]' },
    { name: 'Estudio Yoga & Movilidad', current: 12, max: 20, pct: 60, color: 'text-green-400', bar: 'bg-green-400' },
    { name: 'Wellness & Sauna', current: 10, max: 25, pct: 40, color: 'text-purple-400', bar: 'bg-purple-400' },
  ];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header del Panel de Dueño */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#CCFF00]/10 border border-[#CCFF00]/30 text-xs font-mono text-[#CCFF00] mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>VISTA EXCLUSIVA DE DIRECCIÓN · GYMFLOW OS</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-audiowide text-white tracking-tight">
            PANEL DE CONTROL <span className="text-[#CCFF00]">EJECUTIVO</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#c4c9ac] mt-1">
            Supervisión integral de Finanzas, MRR, Flujo de Caja y Aforo de Instalaciones.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10 text-xs font-semibold flex items-center space-x-2 transition-all active:scale-95"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#CCFF00] ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Actualizando...' : 'Sincronizar'}</span>
          </button>
          
          <button
            onClick={() => setActiveView('ventas')}
            className="px-4 py-2 rounded-xl bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] text-xs font-black flex items-center space-x-1.5 transition-all shadow-[0_0_15px_rgba(204,255,0,0.3)] active:scale-95"
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Ver Reporte de Ventas</span>
          </button>
        </div>
      </div>

      {/* Tarjetas Principales de Finanzas (MRR, Ingresos, Clientes, Aforo) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* KPI 1: MRR */}
        <div className="bg-[#180736] border border-white/10 rounded-3xl p-5 space-y-2 relative overflow-hidden group hover:border-[#CCFF00]/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-[#c4c9ac]">
            <span className="font-mono uppercase tracking-wider">Ingreso Mensual (MRR)</span>
            <span className="flex items-center text-[#00E676] font-mono text-[11px] font-bold">
              <ArrowUpRight className="w-3 h-3 mr-0.5" />
              {financialMetrics.mrrGrowth}
            </span>
          </div>
          <div className="text-3xl font-audiowide text-white">
            {financialMetrics.mrr}
          </div>
          <div className="text-[11px] text-[#c4c9ac] flex justify-between pt-1 border-t border-white/5">
            <span>ARR Proyectado:</span>
            <span className="text-[#CCFF00] font-mono font-bold">{financialMetrics.arrProjected}</span>
          </div>
        </div>

        {/* KPI 2: Socios Activos */}
        <div className="bg-[#180736] border border-white/10 rounded-3xl p-5 space-y-2 relative overflow-hidden group hover:border-[#CCFF00]/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-[#c4c9ac]">
            <span className="font-mono uppercase tracking-wider">Membresías Activas</span>
            <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-[#00E5FF] text-[10px] font-bold border border-cyan-500/20">
              348 Socios
            </span>
          </div>
          <div className="text-3xl font-audiowide text-white">
            {financialMetrics.activeSubscribers}
          </div>
          <div className="text-[11px] text-[#c4c9ac] flex justify-between pt-1 border-t border-white/5">
            <span>Tasa Churn:</span>
            <span className="text-[#00E676] font-mono">{financialMetrics.churnRate} (Óptimo)</span>
          </div>
        </div>

        {/* KPI 3: Ticket Promedio / ARPU */}
        <div className="bg-[#180736] border border-white/10 rounded-3xl p-5 space-y-2 relative overflow-hidden group hover:border-[#CCFF00]/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-[#c4c9ac]">
            <span className="font-mono uppercase tracking-wider">ARPU / Ticket Promedio</span>
            <span className="text-[#c4c9ac] font-mono text-[11px]">Mensual</span>
          </div>
          <div className="text-3xl font-audiowide text-[#CCFF00]">
            {financialMetrics.averageRevenuePerUser}
          </div>
          <div className="text-[11px] text-[#c4c9ac] flex justify-between pt-1 border-t border-white/5">
            <span>Ventas de Hoy:</span>
            <span className="text-white font-mono font-bold">{financialMetrics.todayRevenue}</span>
          </div>
        </div>

        {/* KPI 4: Aforo General en Vivo */}
        <div className="bg-[#180736] border border-white/10 rounded-3xl p-5 space-y-2 relative overflow-hidden group hover:border-[#CCFF00]/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-[#c4c9ac]">
            <span className="font-mono uppercase tracking-wider">Aforo de Instalaciones</span>
            <span className="px-2 py-0.5 rounded-full bg-[#CCFF00] text-[#0D0221] text-[10px] font-black uppercase">
              {occupancyPercentage}%
            </span>
          </div>
          <div className="text-3xl font-audiowide text-white">
            {currentOccupancy} <span className="text-sm font-mono text-[#c4c9ac]">/ {maxCapacity}</span>
          </div>
          <div className="text-[11px] text-[#c4c9ac] flex justify-between pt-1 border-t border-white/5">
            <span>Capacidad Disponible:</span>
            <span className="text-[#00E676] font-mono font-bold">{maxCapacity - currentOccupancy} cupos</span>
          </div>
        </div>
      </div>

      {/* Grid Central: Desglose de Zonas del Gimnasio & Flujo Financiero Semanal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Desglose de Ocupación por Zonas */}
        <div className="lg:col-span-7 bg-[#180736] border border-white/10 rounded-3xl p-6 sm:p-7 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-[#CCFF00]/10 flex items-center justify-center text-[#CCFF00] border border-[#CCFF00]/30">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Capacidad y Aforo por Áreas</h3>
                <p className="text-xs text-[#c4c9ac]">Telemetría en tiempo real recibida vía Edge Connector ZKTeco</p>
              </div>
            </div>
            <button 
              onClick={() => setActiveView('terminales')}
              className="text-xs text-[#CCFF00] hover:underline font-mono"
            >
              Ver Terminales &gt;
            </button>
          </div>

          <div className="space-y-4">
            {gymZones.map((zone, idx) => (
              <div key={idx} className="space-y-1.5 bg-[#0D0221]/50 p-3.5 rounded-2xl border border-white/5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-white">{zone.name}</span>
                  <div className="space-x-2 font-mono">
                    <span className="text-[#c4c9ac]">{zone.current}/{zone.max} personas</span>
                    <span className={`font-bold ${zone.color}`}>({zone.pct}%)</span>
                  </div>
                </div>
                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${zone.bar} rounded-full transition-all duration-500`}
                    style={{ width: `${zone.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Flujo Financiero y Estado de Cobros */}
        <div className="lg:col-span-5 bg-[#180736] border border-white/10 rounded-3xl p-6 sm:p-7 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h3 className="text-lg font-bold text-white">Flujo Financiero Reciente</h3>
              <p className="text-xs text-[#c4c9ac]">Estado de cobros y suscripciones</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#00E676]/10 text-[#00E676] text-xs font-mono border border-[#00E676]/30">
              AUDITADO
            </span>
          </div>

          <div className="space-y-3">
            {[
              { label: 'Renovaciones Automáticas (Mes)', amount: '+$11,240', status: 'Completado', time: 'Hoy' },
              { label: 'Nuevas Altas de Membresías', amount: '+$2,330', status: 'Completado', time: 'Ayer' },
              { label: 'Pases Diarios en Mostrador', amount: '+$780', status: 'Completado', time: 'Esta semana' },
              { label: 'Cobros Pendientes por Reintentar', amount: '$420', status: 'Advertencia', time: '4 cuentas' },
            ].map((item, idx) => (
              <div key={idx} className="p-3 bg-[#0D0221]/60 rounded-xl border border-white/5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">{item.label}</div>
                  <div className="text-[11px] text-[#c4c9ac]">{item.time}</div>
                </div>
                <div className="text-right">
                  <div className={`text-xs font-mono font-bold ${item.status === 'Advertencia' ? 'text-amber-400' : 'text-[#CCFF00]'}`}>
                    {item.amount}
                  </div>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    item.status === 'Advertencia' ? 'bg-amber-400/10 text-amber-300' : 'bg-green-400/10 text-green-300'
                  }`}>
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              onClick={() => setActiveView('suscripciones')}
              className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold border border-white/15 transition-all text-center block"
            >
              Administrar Planes y Cuotas
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
