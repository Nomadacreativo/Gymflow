import React, { useState, useEffect, useCallback } from 'react';
import { CreditCard, Plus, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../../../services/apiClient';

export default function AdminSubscriptionsView() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const BILLING_CYCLE_LABELS = {
    monthly: 'Mensual',
    quarterly: 'Trimestral',
    annual: 'Anual',
    day_pass: 'Pase de Día'
  };

  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('599');
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [featuresText, setFeaturesText] = useState('Acceso 24/7, Pase QR dinámico, Entrenador IA');
  const [submitting, setSubmitting] = useState(false);

  const loadPlans = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/api/plans');
      setPlans(res.data || []);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los planes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const priceCents = Math.round(Number(price) * 100);
      const features = featuresText
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean);
      await apiRequest('/api/plans', {
        method: 'POST',
        body: {
          name: name.trim(),
          price_cents: priceCents,
          currency: 'MXN',
          billing_cycle: billingCycle,
          features
        }
      });
      setName('');
      setShowCreate(false);
      loadPlans();
    } catch (err) {
      setError(err.message || 'No se pudo crear el plan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="text-[11px] font-mono uppercase text-[#00E5FF] tracking-wider">
            CATÁLOGO DE MEMBRESÍAS · POSTGRESQL
          </span>
          <h2 className="text-2xl font-audiowide uppercase text-white mt-1">PLANES Y TARIFAS</h2>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center justify-center gap-2 bg-[#CCFF00] hover:bg-[#b8e600] text-[#0D0221] font-black text-xs uppercase px-5 py-3 rounded-2xl transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Plan</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-[#FF1744]/10 border border-[#FF1744]/35 text-[#FF1744] text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#c4c9ac]">
          <RefreshCw className="w-4 h-4 animate-spin text-[#CCFF00]" />
          <span>Cargando planes...</span>
        </div>
      ) : plans.length === 0 ? (
        <div className="bg-[#180736] border border-dashed border-white/15 rounded-3xl p-10 text-center space-y-3">
          <CreditCard className="w-9 h-9 text-[#c4c9ac]/50 mx-auto" />
          <h3 className="text-base font-bold text-white">Sin planes de suscripción configurados</h3>
          <p className="text-xs text-[#c4c9ac] max-w-md mx-auto">
            Crea al menos un plan mensual, trimestral o anual para asignar membresías y registrar cobros en caja.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white">{plan.name}</h3>
                  <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded-full bg-[#240E4B] text-[#00E5FF] border border-[#00E5FF]/30">
                    {BILLING_CYCLE_LABELS[plan.billing_cycle] || plan.billing_cycle}
                  </span>
                </div>

                <div className="text-3xl font-mono tabular-nums font-black text-[#CCFF00]">
                  {(plan.price_cents / 100).toLocaleString('es-MX', {
                    style: 'currency',
                    currency: plan.currency || 'MXN'
                  })}
                </div>

                <ul className="space-y-1.5 pt-2 border-t border-white/10">
                  {(Array.isArray(plan.features) ? plan.features : []).map((feat, i) => (
                    <li key={i} className="text-xs text-[#c4c9ac] flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#00E676] shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#180736] border border-white/20 rounded-3xl p-6 space-y-4">
            <h3 className="text-lg font-audiowide uppercase text-white">Crear Plan</h3>
            <form onSubmit={handleCreate} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs text-[#c4c9ac]">Nombre del Plan</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Plan Black 24/7"
                  className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-[#c4c9ac]">Precio (MXN)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono tabular-nums focus:border-[#CCFF00] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#c4c9ac]">Ciclo</label>
                  <select
                    value={billingCycle}
                    onChange={(e) => setBillingCycle(e.target.value)}
                    className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                  >
                    <option value="monthly">Mensual</option>
                    <option value="quarterly">Trimestral</option>
                    <option value="annual">Anual</option>
                    <option value="day_pass">Pase de Día</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[#c4c9ac]">Beneficios (separados por coma)</label>
                <input
                  type="text"
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-[#CCFF00] text-[#0D0221] font-black text-xs uppercase py-3 rounded-xl"
                >
                  {submitting ? 'Guardando...' : 'Guardar Plan'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-3 rounded-xl text-xs text-[#c4c9ac] border border-white/15"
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
