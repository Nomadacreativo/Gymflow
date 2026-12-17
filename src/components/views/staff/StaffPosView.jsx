import React, { useState, useEffect } from 'react';
import { ShoppingCart, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { apiRequest } from '../../../services/apiClient';

export default function StaffPosView() {
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  const [memberId, setMemberId] = useState('');
  const [planId, setPlanId] = useState('');
  const [amount, setAmount] = useState('');
  const [concept, setConcept] = useState('Renovación de Membresía');
  const [paymentMethod, setPaymentMethod] = useState('tarjeta');

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [mRes, pRes] = await Promise.all([
          apiRequest('/api/members', { query: { page: 1, limit: 50 } }),
          apiRequest('/api/plans')
        ]);
        if (mounted) {
          setMembers(mRes.data || []);
          setPlans(pRes.data || []);
        }
      } catch {
        // Manejado por estado vacío
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSelectPlan = (selectedId) => {
    setPlanId(selectedId);
    const found = plans.find((p) => p.id === selectedId);
    if (found) {
      setAmount(String((found.price_cents / 100).toFixed(2)));
      setConcept(`Membresía ${found.name}`);
    }
  };

  const handleCharge = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      await apiRequest('/api/payments', {
        method: 'POST',
        body: {
          member_id: memberId,
          plan_id: planId || null,
          amount_cents: Math.round(Number(amount) * 100),
          currency: 'MXN',
          payment_method: paymentMethod,
          concept: concept.trim()
        }
      });
      setFeedback({ type: 'success', text: 'Cobro registrado en PostgreSQL y membresía renovada automáticamente.' });
      setTimeout(() => setFeedback(null), 5000);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'No se pudo registrar el cobro.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-2xl mx-auto">
      <div className="border-b border-white/10 pb-5">
        <span className="text-[11px] font-mono uppercase text-[#00E5FF] tracking-wider">
          RECEPCIÓN · COBRO EN CAJA
        </span>
        <h2 className="text-2xl font-audiowide uppercase text-white mt-1">PUNTO DE COBRO</h2>
        <p className="text-xs text-[#c4c9ac] mt-1">
          Registra pagos de socios y renueva la vigencia del pase QR/biométrico por 30 días automáticamente.
        </p>
      </div>

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#c4c9ac]">
          <RefreshCw className="w-4 h-4 animate-spin text-[#CCFF00]" />
          <span>Cargando socios y planes...</span>
        </div>
      ) : members.length === 0 ? (
        <div className="bg-[#180736] border border-dashed border-white/15 rounded-3xl p-8 text-center space-y-2">
          <ShoppingCart className="w-8 h-8 text-[#c4c9ac]/50 mx-auto" />
          <p className="text-sm font-bold text-white">No hay socios registrados para cobrar</p>
          <p className="text-xs text-[#c4c9ac]">
            Da de alta al menos un socio en la sección de Socios antes de registrar un cobro en caja.
          </p>
        </div>
      ) : (
        <form onSubmit={handleCharge} className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#c4c9ac]">Socio</label>
            <select
              required
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
            >
              <option value="">Selecciona un socio...</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.full_name} ({m.email})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#c4c9ac]">Plan (opcional)</label>
            <select
              value={planId}
              onChange={(e) => handleSelectPlan(e.target.value)}
              className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
            >
              <option value="">Cobro personalizado / sin plan</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — ${(p.price_cents / 100).toFixed(2)} {p.currency}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#c4c9ac]">Monto (MXN)</label>
              <input
                type="number"
                min="1"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="599.00"
                className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono tabular-nums focus:border-[#CCFF00] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#c4c9ac]">Método de Pago</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
              >
                <option value="tarjeta">Tarjeta</option>
                <option value="efectivo">Efectivo</option>
                <option value="transferencia">Transferencia</option>
                <option value="domiciliacion">Domiciliación</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#c4c9ac]">Concepto</label>
            <input
              type="text"
              required
              value={concept}
              onChange={(e) => setConcept(e.target.value)}
              className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
            />
          </div>

          {feedback && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                feedback.type === 'success'
                  ? 'bg-[#00E676]/10 border-[#00E676]/40 text-[#00E676]'
                  : 'bg-[#FF1744]/10 border-[#FF1744]/40 text-[#FF1744]'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#CCFF00] hover:bg-[#b8e600] text-[#0D0221] font-black text-xs uppercase py-3.5 rounded-2xl transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>{submitting ? 'Procesando Cobro...' : 'Registrar Cobro y Renovar'}</span>
          </button>
        </form>
      )}
    </div>
  );
}
