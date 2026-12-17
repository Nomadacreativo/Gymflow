import React, { useState, useEffect, useCallback } from 'react';
import { QrCode, Key, RefreshCw, ShieldCheck, AlertCircle, Activity, Copy, Check } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useRole } from '../../../context/RoleContext';
import { issueSignedQrPass } from '../../../services/gymAccess';
import { apiRequest } from '../../../services/apiClient';

function formatClock(startedAt, nowMs) {
  if (!startedAt) return '00:00:00';
  const diffSec = Math.max(0, Math.floor((nowMs - new Date(startedAt).getTime()) / 1000));
  const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const s = String(diffSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export default function MemberPassView() {
  const { user } = useAuth();
  const { gymConfig } = useRole();

  const [qrToken, setQrToken] = useState('');
  const [expiresAt, setExpiresAt] = useState(null);
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const [memberInfo, setMemberInfo] = useState(null);
  const [activeSession, setActiveSession] = useState({ isActive: false, startedAt: null });
  const [nowMs, setNowMs] = useState(Date.now());

  const loadMemberStatus = useCallback(async () => {
    try {
      const me = await apiRequest('/api/me');
      setMemberInfo(me?.member || null);
      setActiveSession(me?.activeSession || { isActive: false, startedAt: null });
    } catch {
      // Si el socio aún no está vinculado a una sede, el error se reflejará en la emisión QR
    }
  }, []);

  const requestSignedPass = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await issueSignedQrPass();
      const expMs = new Date(res.expiresAt).getTime();
      setQrToken(res.token);
      setExpiresAt(expMs);
      const remaining = Math.max(1, Math.floor((expMs - Date.now()) / 1000));
      setCountdown(remaining);
    } catch (err) {
      setQrToken('');
      setCountdown(0);
      setError(err.message || 'No se pudo emitir el pase QR firmado.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMemberStatus();
    requestSignedPass();
  }, [loadMemberStatus, requestSignedPass]);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      if (expiresAt) {
        const rem = Math.max(0, Math.floor((expiresAt - now) / 1000));
        setCountdown(rem);
        if (rem === 0 && !loading) {
          requestSignedPass();
        }
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [expiresAt, loading, requestSignedPass]);

  const handleCopyToken = async () => {
    if (!qrToken) return;
    try {
      await navigator.clipboard.writeText(qrToken);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignorar si el navegador bloquea el portapapeles
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-xl mx-auto">
      <div className="text-center space-y-2 border-b border-white/10 pb-5">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#240E4B] border border-[#CCFF00]/30 text-xs font-mono text-[#CCFF00]">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>PASE DINÁMICO FIRMADO HMAC-SHA256</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-audiowide uppercase text-white">MI PASE QR</h2>
        <p className="text-xs text-[#c4c9ac] max-w-md mx-auto">
          Presenta tu código firmado en recepción o frente al lector óptico para registrar tu entrada o salida.
        </p>
      </div>

      {/* Reloj en vivo si el socio está entrenando actualmente */}
      {activeSession?.isActive && (
        <div className="bg-[#00E676]/10 border border-[#00E676]/40 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Activity className="w-5 h-5 text-[#00E676] animate-pulse shrink-0" />
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#00E676] block">
                SESIÓN ACTIVA EN SEDE
              </span>
              <span className="text-xs text-white font-semibold">
                ENTRENANDO AHORA:
              </span>
            </div>
          </div>
          <span className="font-mono tabular-nums text-xl sm:text-2xl font-black text-[#CCFF00]">
            {formatClock(activeSession.startedAt, nowMs)}
          </span>
        </div>
      )}

      {/* Tarjeta Principal del Pase */}
      <div className="bg-[#180736] border border-[#CCFF00]/35 rounded-3xl p-6 sm:p-7 space-y-6 shadow-[0_0_28px_rgba(204,255,0,0.1)]">
        <div className="flex items-center justify-between border-b border-white/10 pb-4 gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-white truncate">
              {memberInfo?.full_name || user?.displayName || user?.email?.split('@')[0] || 'Socio Gymflow'}
            </h3>
            <span className="text-xs text-[#c4c9ac] font-mono block truncate">
              {gymConfig.name} · {memberInfo?.plan?.name || 'Sin plan asignado'}
            </span>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase shrink-0 border ${
              memberInfo?.status === 'activo'
                ? 'bg-[#00E676]/15 text-[#00E676] border-[#00E676]/30'
                : 'bg-[#FFAB00]/15 text-[#FFAB00] border-[#FFAB00]/30'
            }`}
          >
            {memberInfo?.status || 'Pendiente'}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Contenedor Vectorial QR */}
          <div className="relative w-44 h-44 bg-white rounded-2xl p-3 flex items-center justify-center overflow-hidden border-2 border-[#CCFF00]/60 shrink-0">
            {qrToken ? (
              <>
                <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Código QR de acceso Gymflow">
                  <rect x="5" y="5" width="26" height="26" fill="#0D0221" rx="3" />
                  <rect x="9" y="9" width="18" height="18" fill="#fff" rx="2" />
                  <rect x="13" y="13" width="10" height="10" fill="#0D0221" rx="1" />

                  <rect x="69" y="5" width="26" height="26" fill="#0D0221" rx="3" />
                  <rect x="73" y="9" width="18" height="18" fill="#fff" rx="2" />
                  <rect x="77" y="13" width="10" height="10" fill="#0D0221" rx="1" />

                  <rect x="5" y="69" width="26" height="26" fill="#0D0221" rx="3" />
                  <rect x="9" y="73" width="18" height="18" fill="#fff" rx="2" />
                  <rect x="13" y="77" width="10" height="10" fill="#0D0221" rx="1" />

                  {/* Módulos deterministas derivados del token HMAC */}
                  {Array.from({ length: 16 }).map((_, idx) => {
                    const code = qrToken.charCodeAt(idx % qrToken.length) || 42;
                    const x = 36 + (idx % 4) * 8;
                    const y = 10 + Math.floor(idx / 4) * 20;
                    if (code % 2 === 0) {
                      return <rect key={idx} x={x} y={y} width="6" height="6" fill="#0D0221" />;
                    }
                    return null;
                  })}

                  <rect x="42" y="42" width="16" height="16" fill="#0D0221" rx="3" />
                  <path d="M51 44 L46 50 L49 50 L48 56 L54 50 L51 50 Z" fill="#CCFF00" />
                </svg>
                <div className="absolute left-0 right-0 h-0.5 bg-[#CCFF00] shadow-[0_0_8px_#CCFF00] animate-scanline" />
              </>
            ) : (
              <QrCode className="w-16 h-16 text-[#0D0221]/30" />
            )}
          </div>

          <div className="flex-1 space-y-3 w-full min-w-0">
            <div className="bg-[#0D0221] rounded-2xl p-3.5 border border-white/10">
              <div className="flex items-center justify-between text-xs text-[#c4c9ac] mb-1">
                <span className="flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-[#00E5FF]" /> Vigencia del Token
                </span>
                <span className="font-mono tabular-nums text-[#CCFF00] font-bold">
                  {countdown}s
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <code className="font-mono text-xs text-white truncate block">
                  {loading ? 'Firmando pase en servidor...' : qrToken || 'Sin token activo'}
                </code>
                {qrToken && (
                  <button
                    type="button"
                    onClick={handleCopyToken}
                    className="p-1.5 rounded-lg bg-[#240E4B] text-[#c4c9ac] hover:text-white shrink-0"
                    title="Copiar token para validación en recepción"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#00E676]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-[#FF1744]/10 border border-[#FF1744]/30 text-[#FF1744] text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>
        </div>

        {/* Único CTA primario sólido de la vista */}
        <button
          type="button"
          onClick={requestSignedPass}
          disabled={loading}
          className="w-full bg-[#CCFF00] hover:bg-[#b8e600] text-[#0D0221] font-black py-3.5 px-4 rounded-2xl flex items-center justify-center space-x-2 transition-all active:scale-95 disabled:opacity-50 text-xs uppercase tracking-wider"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Emitiendo Nuevo Pase...' : 'Regenerar Pase Firmado'}</span>
        </button>
      </div>
    </div>
  );
}
