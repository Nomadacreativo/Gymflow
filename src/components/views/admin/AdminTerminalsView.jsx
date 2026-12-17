import React, { useEffect, useState, useCallback } from 'react';
import { Cpu, Plus, RefreshCw, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../../../services/apiClient';

export default function AdminTerminalsView() {
  const [terminals, setTerminals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', device_sn: '', lan_ip: '' });
  const [saving, setSaving] = useState(false);

  const loadTerminals = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/api/terminals');
      setTerminals(res.data || []);
    } catch (err) {
      setError(err.message || 'No se pudieron consultar las terminales ZKTeco.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTerminals();
  }, [loadTerminals]);

  const handleAddTerminal = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await apiRequest('/api/terminals', {
        method: 'POST',
        body: {
          name: form.name,
          device_sn: form.device_sn,
          lan_ip: form.lan_ip || null
        }
      });
      setForm({ name: '', device_sn: '', lan_ip: '' });
      loadTerminals();
    } catch (err) {
      setError(err.message || 'No se pudo registrar la terminal.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-audiowide text-white uppercase">
            TERMINALES EDGE ZKTECO
          </h1>
          <p className="text-xs text-[#c4c9ac] mt-1">
            Sincronización por webhook HMAC-SHA256 con soporte offline por lotes (<code className="font-mono text-[#00E5FF]">/api/zkteco/webhook</code>)
          </p>
        </div>

        <button
          type="button"
          onClick={loadTerminals}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-full bg-transparent text-[#CCFF00] border border-[#CCFF00] text-xs font-bold"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Actualizar estado</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-[#FF1744]/10 border border-[#FF1744]/40 text-xs text-[#ffb4ab]">
          {error}
        </div>
      )}

      {/* Formulario de registro de terminal real */}
      <form
        onSubmit={handleAddTerminal}
        className="bg-[#180736] border border-white/10 rounded-3xl p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
      >
        <div className="space-y-1">
          <label className="text-[11px] text-[#c4c9ac]">Nombre de torniquete</label>
          <input
            required
            placeholder="Torniquete Entrada #1"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[11px] text-[#c4c9ac]">Número de serie (SN)</label>
          <input
            required
            placeholder="ZK-SN-0001"
            value={form.device_sn}
            onChange={(e) => setForm({ ...form, device_sn: e.target.value })}
            className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white font-mono"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[11px] text-[#c4c9ac]">IP en red local (LAN)</label>
          <input
            placeholder="192.168.x.x"
            value={form.lan_ip}
            onChange={(e) => setForm({ ...form, lan_ip: e.target.value })}
            className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white font-mono"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="py-2.5 px-4 rounded-full bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? 'Registrando...' : 'Registrar terminal'}</span>
        </button>
      </form>

      {/* Lista real de terminales */}
      {loading ? (
        <div className="p-10 text-center text-xs text-[#c4c9ac] bg-[#180736] rounded-3xl">
          Consultando terminales en PostgreSQL...
        </div>
      ) : terminals.length === 0 ? (
        <div className="p-10 text-center space-y-3 bg-[#180736] border border-dashed border-white/15 rounded-3xl">
          <Cpu className="w-10 h-10 text-[#00E5FF]/60 mx-auto" />
          <h2 className="text-sm font-bold text-white">Sin terminales vinculadas</h2>
          <p className="text-xs text-[#c4c9ac] max-w-md mx-auto">
            Registra el número de serie de tus torniquetes ZKTeco y configura el Edge Connector LAN para enviar eventos firmados con <code className="font-mono text-[#CCFF00]">ZKTECO_WEBHOOK_SECRET</code>.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {terminals.map((term) => (
            <div key={term.id} className="bg-[#180736] border border-white/10 rounded-3xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Cpu className="w-5 h-5 text-[#00E5FF]" />
                  <div>
                    <h3 className="text-sm font-bold text-white">{term.name}</h3>
                    <span className="text-[11px] font-mono text-[#c4c9ac]">SN: {term.device_sn}</span>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase ${
                    term.status === 'online'
                      ? 'bg-[#00E676]/15 text-[#00E676]'
                      : term.status === 'mantenimiento'
                        ? 'bg-[#FFAB00]/15 text-[#FFAB00]'
                        : 'bg-[#FF1744]/15 text-[#FF1744]'
                  }`}
                >
                  {term.status}
                </span>
              </div>

              <div className="bg-[#0D0221] rounded-2xl p-3 text-[11px] font-mono text-[#c4c9ac] space-y-1">
                <div className="flex justify-between">
                  <span>IP LAN:</span>
                  <span className="text-white">{term.lan_ip || 'Pendiente'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Protocolo:</span>
                  <span className="text-[#00E5FF]">{term.protocol}</span>
                </div>
                <div className="flex justify-between">
                  <span>Último pulso:</span>
                  <span className="text-white tabular-nums">
                    {term.last_heartbeat_at ? new Date(term.last_heartbeat_at).toLocaleString('es-MX') : 'Sin señal'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="p-4 rounded-2xl bg-[#180736] border border-white/10 flex items-center gap-3 text-xs text-[#c4c9ac]">
        <ShieldCheck className="w-5 h-5 text-[#CCFF00] shrink-0" />
        <span>
          Las llaves HMAC viven exclusivamente en variables de servidor (<code className="font-mono text-white">ZKTECO_WEBHOOK_SECRET</code>) y jamás se envían al navegador.
        </span>
      </div>
    </div>
  );
}
