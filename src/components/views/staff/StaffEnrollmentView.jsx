import React, { useState } from 'react';
import { 
  UserPlus, 
  Fingerprint, 
  Camera, 
  CheckCircle2, 
  Sparkles, 
  CreditCard, 
  QrCode,
  ShieldCheck
} from 'lucide-react';

export default function StaffEnrollmentView() {
  const [formData, setFormData] = useState({
    name: '',
    dni: '',
    email: '',
    phone: '',
    plan: 'Plan Black Anual',
    biometricType: 'fingerprint'
  });
  const [isCapturing, setIsCapturing] = useState(false);
  const [biometricCaptured, setBiometricCaptured] = useState(false);
  const [enrolledSuccess, setEnrolledSuccess] = useState(false);

  const handleCaptureBiometric = () => {
    setIsCapturing(true);
    setTimeout(() => {
      setIsCapturing(false);
      setBiometricCaptured(true);
    }, 1200);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setEnrolledSuccess(true);
    setTimeout(() => {
      setEnrolledSuccess(false);
      setFormData({
        name: '',
        dni: '',
        email: '',
        phone: '',
        plan: 'Plan Black Anual',
        biometricType: 'fingerprint'
      });
      setBiometricCaptured(false);
    }, 3500);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="border-b border-white/10 pb-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-xs font-mono text-[#00E5FF] mb-2">
          <Fingerprint className="w-3.5 h-3.5" />
          <span>ALTA RÁPIDA DE SOCIO CON INTEGRACIÓN ZKTECO</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-audiowide text-white">ENROLAMIENTO BIOMÉTRICO EXPRÉS</h2>
        <p className="text-xs text-[#c4c9ac] mt-1">
          Registra un nuevo socio y sincroniza su plantilla de huella dactilar o rostro en los torniquetes locales en menos de 2 minutos.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Formulario */}
        <div className="lg:col-span-7 bg-[#180736] border border-white/10 rounded-3xl p-6 sm:p-7 space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#c4c9ac]">Nombre Completo</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Mateo Valdés"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#0D0221] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#c4c9ac]/60 focus:border-[#00E5FF] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#c4c9ac]">DNI / Identificación</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. 12345678X"
                  value={formData.dni}
                  onChange={(e) => setFormData({ ...formData, dni: e.target.value })}
                  className="w-full bg-[#0D0221] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#c4c9ac]/60 focus:border-[#00E5FF] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#c4c9ac]">Correo Electrónico</label>
                <input
                  type="email"
                  required
                  placeholder="socio@correo.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-[#0D0221] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#c4c9ac]/60 focus:border-[#00E5FF] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#c4c9ac]">Teléfono Móvil</label>
                <input
                  type="tel"
                  placeholder="+34 600 000 000"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-[#0D0221] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#c4c9ac]/60 focus:border-[#00E5FF] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#c4c9ac]">Membresía Seleccionada</label>
              <select
                value={formData.plan}
                onChange={(e) => setFormData({ ...formData, plan: e.target.value })}
                className="w-full bg-[#0D0221] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#00E5FF] focus:outline-none font-mono"
              >
                <option value="Plan Black Anual">Plan Black Anual ($45 / mes)</option>
                <option value="Plan VIP Mensual">Plan VIP Mensual ($55 / mes)</option>
                <option value="Pase Diario Recurrente">Pase Diario Recurrente ($12 / día)</option>
                <option value="Convenio Corporativo">Convenio Corporativo ($38 / mes)</option>
              </select>
            </div>

            {/* Captura Biométrica ZKTeco */}
            <div className="p-4 bg-[#0D0221] rounded-2xl border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center space-x-1.5">
                  <Fingerprint className="w-4 h-4 text-[#00E5FF]" />
                  <span>Captura de Huella en Lector ZKTeco</span>
                </span>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                  biometricCaptured ? 'bg-green-500/20 text-[#00E676]' : 'bg-white/10 text-[#c4c9ac]'
                }`}>
                  {biometricCaptured ? 'CAPTURADO' : 'PENDIENTE'}
                </span>
              </div>

              <p className="text-[11px] text-[#c4c9ac]">
                Pide al socio que coloque el dedo índice derecho en el escáner del mostrador.
              </p>

              <button
                type="button"
                onClick={handleCaptureBiometric}
                disabled={isCapturing}
                className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold text-xs border border-white/15 flex items-center justify-center space-x-2 transition-all"
              >
                <Fingerprint className={`w-4 h-4 text-[#00E5FF] ${isCapturing ? 'animate-pulse' : ''}`} />
                <span>{isCapturing ? 'Escaneando en ZKTeco...' : biometricCaptured ? 'Re-escanear Huella' : 'Iniciar Captura Biométrica'}</span>
              </button>
            </div>

            {/* CTA Final */}
            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(204,255,0,0.3)] active:scale-95"
            >
              Completar Enrolamiento & Emitir Pase
            </button>
          </form>

          {enrolledSuccess && (
            <div className="p-4 bg-green-950/70 border border-green-500/50 rounded-2xl text-xs text-green-300 flex items-center space-x-3 animate-fadeIn">
              <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
              <div>
                <p className="font-bold">¡Socio enrolado exitosamente!</p>
                <p className="text-[11px] text-green-300/80">
                  Plantilla biométrica sincronizada con torniquetes SpeedGate #1 y #2 vía Edge LAN. Pase digital activo.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Tarjeta Visual de Credencial */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-4 text-center">
            <span className="text-[11px] font-mono text-[#00E5FF] uppercase tracking-wider block">
              VISTA PREVIA DE CREDENCIAL VIRTUAL
            </span>

            <div className="w-20 h-20 bg-white/5 border border-white/15 rounded-full flex items-center justify-center text-[#CCFF00] mx-auto">
              <UserPlus className="w-9 h-9" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-white">
                {formData.name || 'Nombre del Socio'}
              </h3>
              <p className="text-xs text-[#CCFF00] font-mono">{formData.plan}</p>
              <p className="text-[11px] text-[#c4c9ac] font-mono mt-1">
                DNI: {formData.dni || 'Sin especificar'}
              </p>
            </div>

            <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="bg-[#0D0221] p-2.5 rounded-xl border border-white/5">
                <span className="text-[10px] text-[#c4c9ac] block">Torniquetes</span>
                <span className="text-[#00E676] font-bold">Habilitado</span>
              </div>
              <div className="bg-[#0D0221] p-2.5 rounded-xl border border-white/5">
                <span className="text-[10px] text-[#c4c9ac] block">Edge ZKTeco</span>
                <span className="text-[#00E5FF] font-bold">Enrolado</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
