import React from 'react';
import { Zap, Radio, ShieldCheck, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { useRole } from '../../../context/RoleContext';

export default function StaffRelayView() {
  const { triggerManualRelay, manualRelayActive, relayFeedback } = useRole();

  return (
    <div className="space-y-6 animate-fadeIn max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-2 border-b border-white/10 pb-6">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-xs font-mono text-amber-300">
          <Zap className="w-3.5 h-3.5" />
          <span>ACCIONAMIENTO DIRECTO DE RELE · EDGE CONNECTOR LAN</span>
        </div>
        <h2 className="text-3xl font-audiowide text-white">APERTURA MANUAL DE TORNIQUETE</h2>
        <p className="text-xs text-[#c4c9ac] max-w-xl mx-auto">
          Envía un pulso de apertura manual al torniquete ZKTeco SpeedGate en caso de visitas guiadas, personal de mantenimiento o emergencias.
        </p>
      </div>

      {/* Tarjeta de Activación */}
      <div className="bg-[#180736] border border-white/10 rounded-3xl p-8 sm:p-10 text-center space-y-8 shadow-2xl">
        
        {/* Indicador de Estado del Relé */}
        <div className="flex flex-col items-center space-y-3">
          <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all ${
            manualRelayActive 
              ? 'bg-amber-400 text-[#0D0221] shadow-[0_0_50px_rgba(251,191,36,0.6)] scale-105' 
              : 'bg-[#0D0221] text-[#CCFF00] border-4 border-[#CCFF00]/40'
          }`}>
            <Zap className={`w-16 h-16 ${manualRelayActive ? 'animate-bounce' : ''}`} />
          </div>

          <div className="space-y-1">
            <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full uppercase ${
              manualRelayActive 
                ? 'bg-amber-400 text-[#0D0221]' 
                : 'bg-green-500/10 text-[#00E676] border border-green-500/30'
            }`}>
              {manualRelayActive ? 'PASO ABIERTO (PULSO ACTIVO)' : 'RELÉ EN MODO NORMAL CERRADO (NC)'}
            </span>
            <p className="text-xs text-[#c4c9ac] pt-1">
              Conexión directa ZKTeco 192.168.1.120:4370
            </p>
          </div>
        </div>

        {/* Botón Principal de Pulso */}
        <div>
          <button
            type="button"
            onClick={triggerManualRelay}
            disabled={manualRelayActive}
            className={`w-full py-5 px-8 rounded-2xl font-black text-sm uppercase tracking-wider transition-all shadow-xl flex items-center justify-center space-x-3 ${
              manualRelayActive 
                ? 'bg-amber-400 text-[#0D0221] cursor-not-allowed' 
                : 'bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] shadow-[0_0_25px_rgba(204,255,0,0.4)] active:scale-95'
            }`}
          >
            <Radio className={`w-5 h-5 ${manualRelayActive ? 'animate-spin' : ''}`} />
            <span>{manualRelayActive ? 'Torniquete Abierto (4 Segundos)...' : 'ENVIAR PULSO DE APERTURA (PULSO RELÉ)'}</span>
          </button>
        </div>

        {/* Notificación de Respuesta */}
        {relayFeedback && (
          <div className="p-4 bg-green-950/70 border border-green-500/50 rounded-2xl text-xs text-green-300 flex items-center justify-center space-x-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-green-400" />
            <span className="font-semibold">{relayFeedback}</span>
          </div>
        )}

        {/* Parámetros Técnicos */}
        <div className="grid grid-cols-3 gap-3 text-center text-xs font-mono pt-4 border-t border-white/10">
          <div className="bg-[#0D0221] p-3 rounded-2xl border border-white/5">
            <span className="text-[10px] text-[#c4c9ac] block">Tiempo de Pulso</span>
            <span className="text-white font-bold">4.000 ms</span>
          </div>
          <div className="bg-[#0D0221] p-3 rounded-2xl border border-white/5">
            <span className="text-[10px] text-[#c4c9ac] block">Comando Edge</span>
            <span className="text-[#CCFF00] font-bold">AC_UNLOCK_NOW</span>
          </div>
          <div className="bg-[#0D0221] p-3 rounded-2xl border border-white/5">
            <span className="text-[10px] text-[#c4c9ac] block">Auditoría</span>
            <span className="text-[#00E5FF] font-bold">Log Registrado</span>
          </div>
        </div>

      </div>
    </div>
  );
}
