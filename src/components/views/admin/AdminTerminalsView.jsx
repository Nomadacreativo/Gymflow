import React, { useState } from 'react';
import { 
  Cpu, 
  Radio, 
  Wifi, 
  User, 
  Terminal, 
  CheckCircle2, 
  RefreshCw, 
  Zap, 
  AlertTriangle 
} from 'lucide-react';
import { useRole } from '../../../context/RoleContext';

export default function AdminTerminalsView() {
  const { triggerManualRelay, manualRelayActive, relayFeedback } = useRole();
  const [hardwarePing, setHardwarePing] = useState(null);
  const [isPinging, setIsPinging] = useState(false);

  const handleTestPing = () => {
    setIsPinging(true);
    setTimeout(() => {
      const ms = Math.floor(6 + Math.random() * 8);
      setHardwarePing(`${ms}ms (Latencia Ultra-Baja ZKTeco Edge LAN)`);
      setIsPinging(false);
    }, 700);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-xs font-mono text-[#00E5FF] mb-2">
            <Cpu className="w-3.5 h-3.5" />
            <span>ARQUITECTURA EDGE CONNECTOR EN RED LOCAL (LAN)</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-audiowide text-white">TERMINALES EDGE (ZKTECO)</h2>
          <p className="text-xs text-[#c4c9ac] mt-1">
            Supervisión de torniquetes SpeedGate, terminales biométricas ZKTeco, lectores Wiegand 34 y relés de pulso.
          </p>
        </div>

        <button
          onClick={handleTestPing}
          disabled={isPinging}
          className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold border border-white/15 flex items-center space-x-2 transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#00E5FF] ${isPinging ? 'animate-spin' : ''}`} />
          <span>{isPinging ? 'Comprobando...' : 'Test de Latencia LAN'}</span>
        </button>
      </div>

      {hardwarePing && (
        <div className="p-3.5 bg-[#180736] border border-[#00E5FF]/40 rounded-2xl text-xs font-mono text-[#00E5FF] flex items-center space-x-2 animate-fadeIn">
          <Wifi className="w-4 h-4 text-[#00E5FF]" />
          <span>Telemetría: {hardwarePing}</span>
        </div>
      )}

      {/* Grid de Hardware y Torniquetes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Terminal 1 */}
        <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-4 hover:border-[#CCFF00]/40 transition-colors">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#CCFF00]/10 flex items-center justify-center text-[#CCFF00] border border-[#CCFF00]/30">
              <Radio className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-green-500/10 text-[#00E676] border border-green-500/20">
              EN LÍNEA
            </span>
          </div>

          <div>
            <h4 className="text-base font-bold text-white">ZKTeco SpeedGate Pro #1</h4>
            <p className="text-xs text-[#c4c9ac]">Torniquete Bidireccional Óptico Pasillo Principal</p>
          </div>

          <div className="space-y-1.5 text-xs text-[#c4c9ac] pt-2 border-t border-white/10 font-mono">
            <div className="flex justify-between">
              <span>IP / Puerto:</span>
              <span className="text-white">192.168.1.120:4370</span>
            </div>
            <div className="flex justify-between">
              <span>Relé Principal:</span>
              <span className="text-white">Normal Cerrado (NC)</span>
            </div>
            <div className="flex justify-between">
              <span>Firmware:</span>
              <span className="text-[#CCFF00]">v3.4.1 ZK-OS</span>
            </div>
          </div>
        </div>

        {/* Terminal 2 */}
        <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-4 hover:border-[#CCFF00]/40 transition-colors">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#00E5FF]/10 flex items-center justify-center text-[#00E5FF] border border-[#00E5FF]/30">
              <User className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-green-500/10 text-[#00E676] border border-green-500/20">
              EN LÍNEA
            </span>
          </div>

          <div>
            <h4 className="text-base font-bold text-white">ZKTeco FacePass AI</h4>
            <p className="text-xs text-[#c4c9ac]">Lector Biométrico Facial Anti-Suplantación</p>
          </div>

          <div className="space-y-1.5 text-xs text-[#c4c9ac] pt-2 border-t border-white/10 font-mono">
            <div className="flex justify-between">
              <span>IP / Puerto:</span>
              <span className="text-white">192.168.1.122:8000</span>
            </div>
            <div className="flex justify-between">
              <span>Detección Viva:</span>
              <span className="text-white">Infrarrojo 99.8%</span>
            </div>
            <div className="flex justify-between">
              <span>Base Local:</span>
              <span className="text-[#00E5FF]">3,000 Rostros</span>
            </div>
          </div>
        </div>

        {/* Terminal 3 */}
        <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-4 hover:border-[#CCFF00]/40 transition-colors">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/30">
              <Wifi className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-green-500/10 text-[#00E676] border border-green-500/20">
              EN LÍNEA
            </span>
          </div>

          <div>
            <h4 className="text-base font-bold text-white">Módulo RFID / Wiegand 34</h4>
            <p className="text-xs text-[#c4c9ac]">Lector NFC 13.56MHz & Tarjetas Mifare</p>
          </div>

          <div className="space-y-1.5 text-xs text-[#c4c9ac] pt-2 border-t border-white/10 font-mono">
            <div className="flex justify-between">
              <span>Protocolo:</span>
              <span className="text-white">Wiegand 34 / OSDP v2</span>
            </div>
            <div className="flex justify-between">
              <span>Canal:</span>
              <span className="text-white">Edge Connector Local</span>
            </div>
            <div className="flex justify-between">
              <span>Cifrado:</span>
              <span className="text-[#CCFF00]">AES-128 Hardware</span>
            </div>
          </div>
        </div>

      </div>

      {/* Consola de Control de Relé de Emergencia */}
      <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="border-b border-white/10 pb-4">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Terminal className="w-5 h-5 text-[#CCFF00]" />
            <span>Accionamiento de Relé de Apertura ZKTeco</span>
          </h3>
          <p className="text-xs text-[#c4c9ac]">
            Envía un comando de pulso al Edge Connector para destrabar mecánicamente el pasillo #1 durante 4 segundos.
          </p>
        </div>

        <button
          type="button"
          onClick={triggerManualRelay}
          disabled={manualRelayActive}
          className={`w-full py-4 px-6 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow-lg ${
            manualRelayActive 
              ? 'bg-amber-400 text-[#0D0221] animate-pulse' 
              : 'bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] shadow-[0_0_15px_rgba(204,255,0,0.3)]'
          }`}
        >
          <Zap className={`w-4 h-4 ${manualRelayActive ? 'animate-spin' : ''}`} />
          <span>{manualRelayActive ? '¡Relé Activado - Torniquete Abierto (4s)!' : 'Ejecutar Pulso Manual de Apertura'}</span>
        </button>

        {relayFeedback && (
          <div className="p-3 bg-green-950/60 border border-green-500/50 text-green-300 text-xs rounded-xl flex items-center space-x-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
            <span>{relayFeedback}</span>
          </div>
        )}
      </div>
    </div>
  );
}
