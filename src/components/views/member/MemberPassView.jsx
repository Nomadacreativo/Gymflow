import React, { useState, useEffect } from 'react';
import { 
  QrCode, 
  Key, 
  RefreshCw, 
  CheckCircle2, 
  Radio, 
  ShieldCheck, 
  Sparkles,
  Smartphone
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

export default function MemberPassView({ onSimulateScan, isSimulatingScan, scanStatus }) {
  const { user } = useAuth();
  const [countdown, setCountdown] = useState(45);
  const [qrToken, setQrToken] = useState(() => {
    const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `GF-ZK-${randomHex}-PASS`;
  });
  const [totpCode, setTotpCode] = useState(() => {
    return Math.floor(100000 + Math.random() * 900000).toString().replace(/(\d{3})(\d{3})/, '$1-$2');
  });

  // Generador de código rotativo cada 45 segundos
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          generateNewQr();
          return 45;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const generateNewQr = () => {
    const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
    const randomTotp = Math.floor(100000 + Math.random() * 900000).toString().replace(/(\d{3})(\d{3})/, '$1-$2');
    setQrToken(`GF-ZK-${randomHex}-PASS`);
    setTotpCode(randomTotp);
    setCountdown(45);
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-2 border-b border-white/10 pb-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#CCFF00]/10 border border-[#CCFF00]/30 text-xs font-mono text-[#CCFF00]">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>CREDENCIAL BIOMÉTRICA DIGITAL VIVA</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-audiowide text-white">MI PASE DE ACCESO QR</h2>
        <p className="text-xs text-[#c4c9ac] max-w-md mx-auto">
          Presenta este código frente al lector óptico del torniquete para ingresar instantáneamente al club.
        </p>
      </div>

      {/* Tarjeta del Pase Digital */}
      <div className="bg-[#180736] border border-[#CCFF00]/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-[0_0_30px_rgba(204,255,0,0.12)]">
        
        {/* Cabecera del Pase */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <span className="text-[10px] font-mono uppercase text-[#CCFF00] tracking-widest block">
              SOCIO VERIFICADO
            </span>
            <h3 className="text-lg font-bold text-white">
              {user?.displayName || user?.email?.split('@')[0] || 'Atleta Gymflow'}
            </h3>
            <span className="text-xs text-[#c4c9ac] font-mono">Sede Central · Acceso 24/7</span>
          </div>

          <span className="px-3 py-1 bg-[#CCFF00] text-[#0D0221] text-xs font-black rounded-full uppercase">
            PLAN BLACK
          </span>
        </div>

        {/* QR y Códigos Dinámicos */}
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Lector QR Visual con línea láser animada */}
          <div className="relative w-48 h-48 bg-white rounded-2xl p-3 flex items-center justify-center overflow-hidden border-2 border-[#CCFF00]/50 shadow-inner shrink-0">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {/* Outer Finders */}
              <rect x="5" y="5" width="26" height="26" fill="#000" rx="3" />
              <rect x="9" y="9" width="18" height="18" fill="#fff" rx="2" />
              <rect x="13" y="13" width="10" height="10" fill="#000" rx="1" />

              <rect x="69" y="5" width="26" height="26" fill="#000" rx="3" />
              <rect x="73" y="9" width="18" height="18" fill="#fff" rx="2" />
              <rect x="77" y="13" width="10" height="10" fill="#000" rx="1" />

              <rect x="5" y="69" width="26" height="26" fill="#000" rx="3" />
              <rect x="9" y="73" width="18" height="18" fill="#fff" rx="2" />
              <rect x="13" y="77" width="10" height="10" fill="#000" rx="1" />

              {/* Pattern modules */}
              <rect x="36" y="8" width="6" height="6" fill="#000" />
              <rect x="48" y="8" width="6" height="6" fill="#000" />
              <rect x="42" y="18" width="6" height="6" fill="#000" />
              <rect x="8" y="38" width="6" height="6" fill="#000" />
              <rect x="38" y="38" width="8" height="8" fill="#000" />
              <rect x="52" y="38" width="6" height="6" fill="#000" />
              <rect x="68" y="44" width="6" height="6" fill="#000" />
              <rect x="77" y="77" width="10" height="10" fill="#000" rx="1" />
              
              {/* Gymflow Bolt Center */}
              <rect x="42" y="42" width="16" height="16" fill="#0D0221" rx="3" />
              <path d="M51 44 L46 50 L49 50 L48 56 L54 50 L51 50 Z" fill="#CCFF00" />
            </svg>

            {/* Láser de escaneo animado */}
            <div className="absolute left-0 right-0 h-1 bg-[#CCFF00] shadow-[0_0_10px_#CCFF00] animate-scanline" />
          </div>

          {/* Tokens Rotativos */}
          <div className="flex-1 space-y-3 w-full">
            <div className="bg-[#0D0221] rounded-2xl p-3.5 border border-white/10">
              <div className="flex items-center justify-between text-xs text-[#c4c9ac] mb-1">
                <span className="flex items-center gap-1">
                  <Key className="w-3.5 h-3.5 text-[#CCFF00]" /> Token Dinámico
                </span>
                <span className="font-mono text-[#CCFF00] font-bold">{countdown}s</span>
              </div>
              <div className="font-mono text-sm text-white font-bold tracking-wider truncate">
                {qrToken}
              </div>
            </div>

            <div className="bg-[#0D0221] rounded-2xl p-3.5 border border-white/10">
              <div className="text-xs text-[#c4c9ac] mb-1">Código de Seguridad TOTP</div>
              <div className="font-mono text-2xl text-[#CCFF00] font-black tracking-widest">
                {totpCode}
              </div>
            </div>
          </div>
        </div>

        {/* Acciones del Socio */}
        <div className="space-y-3 pt-2">
          <button
            onClick={onSimulateScan}
            disabled={isSimulatingScan}
            className="w-full bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-black py-3.5 px-4 rounded-2xl flex items-center justify-center space-x-2 transition-all shadow-[0_0_20px_rgba(204,255,0,0.3)] active:scale-95 disabled:opacity-50"
          >
            <Radio className={`w-5 h-5 ${isSimulatingScan ? 'animate-spin' : ''}`} />
            <span>{isSimulatingScan ? 'Verificando con torniquete...' : 'Simular Apertura en Torniquete'}</span>
          </button>

          <button
            onClick={generateNewQr}
            className="w-full bg-white/5 hover:bg-white/10 text-white font-semibold py-2.5 px-4 rounded-xl border border-white/10 flex items-center justify-center space-x-2 transition-all text-xs"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#CCFF00]" />
            <span>Regenerar Pase Inmediatamente</span>
          </button>
        </div>

        {/* Feedback Banner */}
        {scanStatus && (
          <div className="p-4 rounded-2xl bg-green-950/70 border border-green-500/50 text-green-300 text-xs flex items-center space-x-3 animate-fadeIn">
            <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
            <span className="font-semibold">{scanStatus.text}</span>
          </div>
        )}

      </div>
    </div>
  );
}
