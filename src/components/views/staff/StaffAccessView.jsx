import React, { useState } from 'react';
import { 
  Radio, 
  Activity, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  ShieldCheck, 
  Zap, 
  Trash2,
  User,
  Fingerprint
} from 'lucide-react';
import { useRole } from '../../../context/RoleContext';

export default function StaffAccessView({ recentAccesses = [], onSimulateScan, isSimulatingScan, onClearHistory }) {
  const { triggerManualRelay, manualRelayActive } = useRole();
  const [filterType, setFilterType] = useState('all');

  const filteredLogs = filterType === 'all' 
    ? recentAccesses 
    : recentAccesses.filter(l => l.status === filterType);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-xs font-mono text-[#00E5FF] mb-2">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>MOSTRADOR DE RECEPCIÓN · TORNIQUETES EN VIVO</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-audiowide text-white">CONTROL DE ACCESO EN VIVO</h2>
          <p className="text-xs text-[#c4c9ac] mt-1">
            Supervisión continua de validaciones de paso ZKTeco SpeedGate en torniquetes #1 y #2.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={triggerManualRelay}
            disabled={manualRelayActive}
            className={`px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center space-x-2 transition-all shadow-md ${
              manualRelayActive ? 'bg-amber-400 text-[#0D0221]' : 'bg-[#180736] text-[#CCFF00] border border-[#CCFF00]'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>{manualRelayActive ? 'Relé Activo (4s)' : 'Pulso Relé'}</span>
          </button>

          <button
            onClick={onSimulateScan}
            disabled={isSimulatingScan}
            className="px-4 py-2.5 rounded-xl bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-black text-xs flex items-center space-x-2 transition-all shadow-[0_0_15px_rgba(204,255,0,0.3)] active:scale-95"
          >
            <Radio className={`w-4 h-4 ${isSimulatingScan ? 'animate-spin' : ''}`} />
            <span>{isSimulatingScan ? 'Validando...' : 'Simular Pase'}</span>
          </button>
        </div>
      </div>

      {/* Grid de Estado Rápido de Torniquetes */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#180736] border border-white/10 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono text-[#c4c9ac] block">Torniquete #1 (Entrada)</span>
            <span className="text-lg font-bold text-white">SpeedGate Óptico</span>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-green-500/10 text-[#00E676] text-xs font-mono font-bold flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00E676] animate-ping" />
            <span>LISTO</span>
          </span>
        </div>

        <div className="bg-[#180736] border border-white/10 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono text-[#c4c9ac] block">Torniquete #2 (Salida)</span>
            <span className="text-lg font-bold text-white">SpeedGate Óptico</span>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-green-500/10 text-[#00E676] text-xs font-mono font-bold flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00E676]" />
            <span>LISTO</span>
          </span>
        </div>

        <div className="bg-[#180736] border border-white/10 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono text-[#c4c9ac] block">Edge Connector LAN</span>
            <span className="text-lg font-bold text-[#00E5FF]">192.168.1.120</span>
          </div>
          <span className="text-xs font-mono text-[#CCFF00]">0.8ms</span>
        </div>
      </div>

      {/* Historial en Vivo */}
      <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-[#00E5FF]/10 flex items-center justify-center text-[#00E5FF] border border-[#00E5FF]/30">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Pases Validados en Tiempo Real</h3>
              <p className="text-xs text-[#c4c9ac]">Validación de cuota y biometría instantánea</p>
            </div>
          </div>

          {recentAccesses.length > 0 && (
            <button
              onClick={onClearHistory}
              className="text-xs text-[#c4c9ac] hover:text-red-400 flex items-center space-x-1 font-mono transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Limpiar Historial</span>
            </button>
          )}
        </div>

        {recentAccesses.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#c4c9ac] space-y-2">
            <ShieldCheck className="w-8 h-8 text-[#00E5FF] mx-auto opacity-60" />
            <p>No hay accesos recientes registrados.</p>
            <p className="text-[11px]">Haz clic en "Simular Pase" para probar la validación en tiempo real.</p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {recentAccesses.map((log) => (
              <div 
                key={log.id} 
                className="bg-[#0D0221]/60 p-3.5 rounded-2xl border border-white/5 flex items-center justify-between hover:border-white/15 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    log.status === 'Permitido' ? 'bg-[#00E676] shadow-[0_0_8px_#00E676]' : 'bg-[#FF1744] shadow-[0_0_8px_#FF1744]'
                  }`} />
                  <div>
                    <div className="text-xs font-bold text-white">{log.user}</div>
                    <div className="text-[11px] text-[#c4c9ac] flex items-center space-x-2">
                      <span>{log.type}</span>
                      <span>•</span>
                      <span className="text-[#00E5FF]">{log.role}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    log.status === 'Permitido' 
                      ? 'bg-green-500/10 text-[#00E676] border border-green-500/20' 
                      : 'bg-red-500/10 text-[#FF1744] border border-red-500/20'
                  }`}>
                    {log.status}
                  </span>
                  <div className="text-[10px] font-mono text-[#c4c9ac] mt-1">{log.time}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
