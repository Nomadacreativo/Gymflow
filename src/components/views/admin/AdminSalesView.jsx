import React, { useState, useEffect, useCallback } from 'react';
import { DollarSign, RefreshCw, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiRequest } from '../../../services/apiClient';

export default function AdminSalesView() {
  const [payments, setPayments] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/api/payments', { query: { page, limit: 20 } });
      setPayments(res.data || []);
      setPagination(res.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'No se pudo cargar el historial de pagos.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const pageTotal = payments.reduce((sum, p) => sum + (p.amount_cents || 0), 0) / 100;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="text-[11px] font-mono uppercase text-[#00E5FF] tracking-wider">
            EXCLUSIVO SUPERADMIN · AUDITORÍA FINANCIERA
          </span>
          <h2 className="text-2xl font-audiowide uppercase text-white mt-1">PAGOS Y FACTURACIÓN</h2>
        </div>

        <button
          type="button"
          onClick={loadPayments}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-transparent border border-white/20 hover:bg-white/5 text-xs font-semibold text-white"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#CCFF00] ${loading ? 'animate-spin' : ''}`} />
          <span>Actualizar</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-[#FF1744]/10 border border-[#FF1744]/35 text-[#FF1744] text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[#180736] border border-white/10 rounded-2xl p-5">
          <span className="text-[11px] font-mono uppercase text-[#c4c9ac]">Registros Totales</span>
          <div className="text-3xl font-mono tabular-nums font-black text-white mt-1">
            {pagination.total}
          </div>
        </div>
        <div className="bg-[#180736] border border-white/10 rounded-2xl p-5">
          <span className="text-[11px] font-mono uppercase text-[#c4c9ac]">Subtotal en Página Actual</span>
          <div className="text-3xl font-mono tabular-nums font-black text-[#CCFF00] mt-1">
            {pageTotal.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}
          </div>
        </div>
      </div>

      <div className="bg-[#180736] border border-white/10 rounded-3xl overflow-hidden">
        {loading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#c4c9ac]">
            <RefreshCw className="w-4 h-4 animate-spin text-[#CCFF00]" />
            <span>Consultando PostgreSQL...</span>
          </div>
        ) : payments.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <DollarSign className="w-9 h-9 text-[#c4c9ac]/50 mx-auto" />
            <p className="text-sm font-bold text-white">Sin pagos registrados todavía</p>
            <p className="text-xs text-[#c4c9ac] max-w-md mx-auto">
              Los cobros realizados desde caja por el personal aparecerán aquí con monto, método y socio.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#240E4B] text-[#c4c9ac] font-mono uppercase text-[10px]">
                <tr>
                  <th className="px-5 py-3.5">Socio</th>
                  <th className="px-5 py-3.5">Concepto</th>
                  <th className="px-5 py-3.5">Método</th>
                  <th className="px-5 py-3.5">Monto</th>
                  <th className="px-5 py-3.5">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5 text-white font-semibold">
                      {p.member?.full_name || 'Socio'}
                    </td>
                    <td className="px-5 py-3.5 text-[#c4c9ac]">{p.concept}</td>
                    <td className="px-5 py-3.5 font-mono uppercase text-[#00E5FF]">{p.payment_method}</td>
                    <td className="px-5 py-3.5 font-mono tabular-nums font-bold text-[#CCFF00]">
                      {(p.amount_cents / 100).toLocaleString('es-MX', {
                        style: 'currency',
                        currency: p.currency || 'MXN'
                      })}
                    </td>
                    <td className="px-5 py-3.5 font-mono tabular-nums text-[#c4c9ac]">
                      {new Date(p.paid_at).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="px-5 py-3.5 border-t border-white/10 flex items-center justify-between text-xs font-mono text-[#c4c9ac]">
          <span className="tabular-nums">
            Página {pagination.page} de {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-2 rounded-lg border border-white/15 disabled:opacity-40"
              aria-label="Página anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-2 rounded-lg border border-white/15 disabled:opacity-40"
              aria-label="Página siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
