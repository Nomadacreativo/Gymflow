import React, { useState, useEffect, useCallback } from 'react';
import { Radio, QrCode, RefreshCw, CheckCircle2, XCircle, Timer } from 'lucide-react';
import { getAccessLogs, verifySignedQrPass } from '../../../services/gymAccess';
import { formatElapsedClock } from '../../../../api/_lib/workoutClock';

export default function StaffAccessView() {
  const [logs, setLogs] = useState([]);
  const [activeWorkouts, setActiveWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nowMs, setNowMs] = useState(Date.now());

  const [qrInput, setQrInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyFeedback, setVerifyFeedback] = useState(null);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAccessLogs({ page: 1, limit: 25 });
      setLogs(res.data || []);
      setActiveWorkouts(res.activeWorkouts || []);
    } catch {
      // mantener estado limpio
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  // Reloj en vivo cada segundo para los socios entrenando ahora
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const handleVerifyQr = async (e) => {
    e.preventDefault();
    if (!qrInput.trim()) return;
    setVerifying(true);
    setVerifyFeedback(null);
    try {
      const res = await verifySignedQrPass({ token: qrInput.trim(), terminalName: 'Recepción Principal' });
      setVerifyFeedback({
        allowed: res.allowed,
        text: res.allowed
          ? `${res.eventType} autorizada: ${res.member?.full_name}${res.durationMinutes ? ` (${res.durationMinutes} min)` : ''}`
          : res.reason || 'Acceso denegado'
      });
      setQrInput('');
      loadFeed();
      setTimeout(() => setVerifyFeedback(null), 5000);
    } catch (err) {
      setVerifyFeedback({ allowed: false, text: err.message || 'No se pudo verificar el código QR.' });
      setTimeout(() => setVerifyFeedback(null), 5000);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-audiowide text-white uppercase flex items-center gap-2">
            <Radio className="w-5 h-5 text-[#00E676]" />
            <span>CONTROL DE ACCESO EN VIVO</span>
          </h1>
          <p className="text-xs text-[#c4c9ac] mt-1">
            Validador QR HMAC-SHA256 y monitor de relojes activos de entrenamiento
          </p>
        </div>

        <button
          type="button"
          onClick={loadFeed}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-transparent text-[#CCFF00] border border-[#CCFF00] text-xs font-bold"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Actualizar</span>
        </button>
      </div>

      {/* Validador QR firmado */}
      <form onSubmit={handleVerifyQr} className="bg-[#180736] border border-white/10 rounded-3xl p-5 space-y-3">
        <label className="text-xs font-semibold text-white flex items-center gap-2">
          <QrCode className="w-4 h-4 text-[#CCFF00]" />
          <span>Validar token QR firmado (ENTRADA / SALIDA automática)</span>
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            placeholder="Pega o escanea el código QR firmado..."
            className="flex-1 bg-[#240E4B] border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#CCFF00]"
          />
          <button
            type="submit"
            disabled={verifying || !qrInput.trim()}
            className="px-6 py-2.5 rounded-full bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-black text-xs uppercase tracking-wider disabled:opacity-50"
          >
            {verifying ? 'Validando...' : 'Validar pase'}
          </button>
        </div>

        {verifyFeedback && (
          <div
            className={`p-3 rounded-2xl border text-xs flex items-center gap-2 ${
              verifyFeedback.allowed
                ? 'bg-[#00E676]/10 border-[#00E676]/40 text-[#00E676]'
                : 'bg-[#FF1744]/10 border-[#FF1744]/40 text-[#FF1744]'
            }`}
          >
            {verifyFeedback.allowed ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
            <span>{verifyFeedback.text}</span>
          </div>
        )}
      </form>

      {/* Monitor de Relojes de Entrenamiento Activos */}
      <div className="bg-[#180736] border border-white/10 rounded-3xl p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Timer className="w-4 h-4 text-[#00E5FF]" />
            <span>Entrenando ahora ({activeWorkouts.length})</span>
          </h2>
          <span className="text-[10px] font-mono text-[#00E676] uppercase">EN VIVO</span>
        </div>

        {activeWorkouts.length === 0 ? (
          <p className="text-xs text-[#c4c9ac] py-4 text-center">
            No hay sesiones de entrenamiento abiertas en este momento.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeWorkouts.map((item) => (
              <div
                key={item.member_id}
                className="p-3.5 rounded-2xl bg-[#0D0221] border border-white/10 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{item.member_name}</p>
                  <p className="text-[10px] text-[#c4c9ac] truncate">{item.terminal_name}</p>
                </div>
                <span className="font-mono text-xs font-bold text-[#CCFF00] tabular-nums shrink-0">
                  {formatElapsedClock(item.started_at, nowMs)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Historial de accesos reales */}
      <div className="bg-[#180736] border border-white/10 rounded-3xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-white border-b border-white/10 pb-3">
          Últimos registros (PostgreSQL)
        </h2>

        {logs.length === 0 ? (
          <p className="text-xs text-[#c4c9ac] py-6 text-center">
            Aún no hay registros de acceso en la sede.
          </p>
        ) : (
          <div className="space-y-2">
            {logs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-2xl bg-[#0D0221] border border-white/5 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-white truncate">{log.member_name}</div>
                  <div className="text-[11px] text-[#c4c9ac] font-mono">
                    {log.event_type} · {log.terminal_name} · {log.method}
                    {log.duration_minutes ? ` · ${log.duration_minutes} min` : ''}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      log.status === 'PERMITIDO'
                        ? 'bg-[#00E676]/15 text-[#00E676]'
                        : 'bg-[#FF1744]/15 text-[#FF1744]'
                    }`}
                  >
                    {log.status}
                  </span>
                  <div className="text-[10px] font-mono text-[#c4c9ac] mt-1 tabular-nums">
                    {new Date(log.event_timestamp).toLocaleTimeString('es-MX', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
