import React, { useState, useEffect, useCallback } from 'react';
import { Users, Search, UserPlus, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { apiRequest } from '../../../services/apiClient';

export default function AdminMembersView() {
  const [members, setMembers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', biometric_uid: '' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const loadMembers = useCallback(async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/api/members', {
        query: { page, limit: 15, search, status: statusFilter }
      });
      setMembers(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      setError(err.message || 'No se pudo cargar el listado de socios.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    loadMembers(1);
  }, [loadMembers]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      await apiRequest('/api/members', {
        method: 'POST',
        body: {
          full_name: form.full_name,
          email: form.email,
          phone: form.phone || null,
          biometric_uid: form.biometric_uid || null
        }
      });
      setForm({ full_name: '', email: '', phone: '', biometric_uid: '' });
      setShowModal(false);
      loadMembers(1);
    } catch (err) {
      setFormError(err.message || 'No se pudo registrar el socio.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-audiowide text-white uppercase">
            DIRECTORIO DE SOCIOS
          </h1>
          <p className="text-xs text-[#c4c9ac] mt-1 font-mono tabular-nums">
            Total registrado: {pagination.total} socios
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-full bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-black text-xs uppercase tracking-wider"
        >
          <UserPlus className="w-4 h-4" />
          <span>Nuevo socio</span>
        </button>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#c4c9ac] absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre o correo..."
            className="w-full bg-[#240E4B] border border-white/10 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-[#c4c9ac]/60 focus:outline-none focus:border-[#CCFF00]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-[#240E4B] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#CCFF00]"
        >
          <option value="">Todos los estados</option>
          <option value="activo">Activos</option>
          <option value="vencido">Vencidos</option>
          <option value="suspendido">Suspendidos</option>
        </select>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-[#FF1744]/10 border border-[#FF1744]/40 text-xs text-[#ffb4ab]">
          {error}
        </div>
      )}

      {/* Tabla */}
      <div className="bg-[#180736] border border-white/10 rounded-3xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-xs text-[#c4c9ac]">Cargando socios desde PostgreSQL...</div>
        ) : members.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <Users className="w-10 h-10 text-[#c4c9ac]/50 mx-auto" />
            <p className="text-sm font-bold text-white">No hay socios registrados todavía</p>
            <p className="text-xs text-[#c4c9ac]">
              Usa el botón "Nuevo socio" para crear el primer expediente real de tu sede.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#240E4B] text-[#c4c9ac] font-mono uppercase text-[11px]">
                <tr>
                  <th className="px-4 py-3">Socio</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">ID Biométrico</th>
                  <th className="px-4 py-3">Vigencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {members.map((m) => (
                  <tr key={m.id} className="hover:bg-white/5">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">{m.full_name}</div>
                      <div className="text-[11px] text-[#c4c9ac] font-mono">{m.email}</div>
                    </td>
                    <td className="px-4 py-3 text-[#eaddff]">{m.plan?.name || 'Sin plan'}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-bold uppercase ${
                          m.status === 'activo'
                            ? 'bg-[#00E676]/15 text-[#00E676]'
                            : m.status === 'vencido'
                              ? 'bg-[#FFAB00]/15 text-[#FFAB00]'
                              : 'bg-[#FF1744]/15 text-[#FF1744]'
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[#00E5FF]">{m.biometric_uid || '—'}</td>
                    <td className="px-4 py-3 font-mono text-[#c4c9ac] tabular-nums">
                      {m.valid_until ? new Date(m.valid_until).toLocaleDateString('es-MX') : 'Sin fecha'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Paginación real en servidor */}
        <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between text-xs text-[#c4c9ac] font-mono">
          <span className="tabular-nums">
            Página {pagination.page} de {pagination.totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => loadMembers(pagination.page - 1)}
              className="p-2 rounded-xl bg-[#240E4B] disabled:opacity-40 text-white"
              aria-label="Página anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => loadMembers(pagination.page + 1)}
              className="p-2 rounded-xl bg-[#240E4B] disabled:opacity-40 text-white"
              aria-label="Página siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Modal de Alta */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-[#180736] border border-white/15 rounded-3xl p-6 space-y-4">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              aria-label="Cerrar"
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-[#c4c9ac] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <h2 className="text-lg font-audiowide text-white">ALTA DE SOCIO</h2>

            <form onSubmit={handleCreate} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs text-[#c4c9ac]">Nombre completo</label>
                <input
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[#c4c9ac]">Correo electrónico</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-[#c4c9ac]">Teléfono</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#c4c9ac]">ID ZKTeco (opcional)</label>
                  <input
                    value={form.biometric_uid}
                    onChange={(e) => setForm({ ...form, biometric_uid: e.target.value })}
                    className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white font-mono"
                  />
                </div>
              </div>

              {formError && <p className="text-xs text-[#FF1744]">{formError}</p>}

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 rounded-full bg-[#CCFF00] text-[#0D0221] font-black text-xs uppercase tracking-wider disabled:opacity-50"
              >
                {saving ? 'Guardando...' : 'Registrar socio'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
