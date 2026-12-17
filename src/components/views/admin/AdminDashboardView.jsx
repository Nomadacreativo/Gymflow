import React, { useEffect, useState, useCallback } from 'react';
import {
  DollarSign,
  Users,
  Activity,
  Cpu,
  RefreshCw,
  CreditCard,
  UserPlus,
  BarChart3
} from 'lucide-react';
import { apiRequest } from '../../../services/apiClient';
import { useRole } from '../../../context/RoleContext';

export default function AdminDashboardView() {
  const { setActiveView, gymConfig, refreshGymConfig } = useRole();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMetrics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/api/dashboard/metrics');
      setMetrics(data);
      refreshGymConfig();
    } catch (err) {
      setError(err.message || 'No se pudieron cargar las métricas financieras.');
    } finally {
      setLoading(false);
    }
  }, [refreshGymConfig]);

  useEffect(() => {
    loadMetrics();
  }, [loadMetrics]);

  const maxCapacity = metrics?.maxCapacity ?? gymConfig.maxCapacity ?? 220;
  const activeOccupancy = metrics?.activeOccupancy ?? gymConfig.activeOccupancy ?? 0;
  const occupancyPct = Math.min(100, Math.round((activeOccupancy / Math.max(1, maxCapacity)) * 100));
  const mrr = metrics?.mrr ?? 0;
  const totalMembers = metrics?.totalMembers ?? 0;
  const activeMembers = metrics?.activeMembers ?? 0;
  const revenueSeries = metrics?.revenueSeries || [];
  const maxBar = Math.max(...revenueSeries.map((r) => r.amount), 1);

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-audiowide text-white uppercase tracking-wide">
            PANEL FINANCIERO Y OPERATIVO
          </h1>
          <p className="text-xs text-[#c4c9ac] mt-1">
            Métricas reales desde PostgreSQL para {metrics?.gymName || gymConfig.name}
          </p>
        </div>

        <button
          type="button"
          onClick={loadMetrics}
          disabled={loading}
          className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-full bg-transparent hover:bg-[#CCFF00]/10 text-[#CCFF00] border border-[#CCFF00] text-xs font-bold transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Actualizar datos</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-[#FF1744]/10 border border-[#FF1744]/40 text-xs text-[#ffb4ab]">
          {error}
        </div>
      )}

      {/* KPIs Reales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#180736] border border-white/10 rounded-3xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#c4c9ac] text-xs">
            <span>MRR del mes</span>
            <DollarSign className="w-4 h-4 text-[#CCFF00]" />
          </div>
          <div className="text-2xl font-mono font-bold text-[#CCFF00] tabular-nums">
            ${mrr.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-[#c4c9ac]">Ingresos completados del mes actual</p>
        </div>

        <div className="bg-[#180736] border border-white/10 rounded-3xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#c4c9ac] text-xs">
            <span>Socios activos</span>
            <Users className="w-4 h-4 text-[#00E5FF]" />
          </div>
          <div className="text-2xl font-mono font-bold text-white tabular-nums">
            {activeMembers} <span className="text-sm text-[#c4c9ac]">/ {totalMembers}</span>
          </div>
          <p className="text-[11px] text-[#c4c9ac]">Directorio vigente en sede</p>
        </div>

        <div className="bg-[#180736] border border-white/10 rounded-3xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#c4c9ac] text-xs">
            <span>Aforo en tiempo real</span>
            <Activity className="w-4 h-4 text-[#00E676]" />
          </div>
          <div className="text-2xl font-mono font-bold text-white tabular-nums">
            {activeOccupancy} <span className="text-sm text-[#c4c9ac]">/ {maxCapacity}</span>
          </div>
          <div className="h-1.5 rounded-full bg-[#240E4B] overflow-hidden">
            <div className="h-full bg-[#00E676]" style={{ width: `${occupancyPct}%` }} />
          </div>
        </div>

        <div className="bg-[#180736] border border-white/10 rounded-3xl p-5 space-y-2">
          <div className="flex items-center justify-between text-[#c4c9ac] text-xs">
            <span>Terminales ZKTeco</span>
            <Cpu className="w-4 h-4 text-[#00E5FF]" />
          </div>
          <div className="text-2xl font-mono font-bold text-white tabular-nums">
            {metrics?.onlineTerminals ?? 0}{' '}
            <span className="text-sm text-[#c4c9ac]">/ {metrics?.totalTerminals ?? 0}</span>
          </div>
          <p className="text-[11px] text-[#c4c9ac]">Dispositivos en línea vía Edge LAN</p>
        </div>
      </div>

      {/* Gráfica Financiera Real o Empty State Claro */}
      <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#CCFF00]" />
            <span>Evolución Mensual de Ingresos (MRR Real)</span>
          </h2>
          <span className="text-[11px] font-mono text-[#c4c9ac] tabular-nums">
            Total acumulado: ${(metrics?.totalRevenue ?? 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
          </span>
        </div>

        {revenueSeries.length === 0 || mrr === 0 ? (
          <div className="py-10 px-4 text-center space-y-4 bg-[#0D0221] rounded-2xl border border-dashed border-white/15">
            <div className="w-12 h-12 rounded-2xl bg-[#240E4B] text-[#CCFF00] flex items-center justify-center mx-auto">
              <CreditCard className="w-6 h-6" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="text-sm font-bold text-white">Sin movimientos financieros registrados</h3>
              <p className="text-xs text-[#c4c9ac]">
                Aún no existen pagos completados en PostgreSQL. Crea tus planes de membresía y registra tu primer cobro para visualizar la evolución real del MRR.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActiveView('planes')}
                className="px-5 py-2.5 rounded-full bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-black text-xs uppercase tracking-wider"
              >
                Configurar planes
              </button>
              <button
                type="button"
                onClick={() => setActiveView('miembros')}
                className="px-4 py-2.5 rounded-full bg-transparent hover:bg-white/5 text-white border border-white/20 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5 text-[#00E5FF]" />
                <span>Dar de alta socio</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 items-end h-52 pt-4">
            {revenueSeries.map((point) => {
              const pct = Math.max(8, Math.round((point.amount / maxBar) * 100));
              return (
                <div key={point.month} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-mono text-[#CCFF00] tabular-nums">
                    ${point.amount.toLocaleString('es-MX', { maximumFractionDigits: 0 })}
                  </span>
                  <div className="w-full bg-[#240E4B] rounded-t-xl flex items-end h-36 overflow-hidden">
                    <div
                      className="w-full bg-[#CCFF00] rounded-t-xl transition-all"
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-[#c4c9ac]">{point.month}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
