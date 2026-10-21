import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  CreditCard, 
  ShieldCheck, 
  Calendar, 
  CheckCircle2, 
  Key, 
  Save, 
  Sparkles, 
  Lock 
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

export default function UserAccountView() {
  const { user } = useAuth();

  const [nombre, setNombre] = useState(user?.user_metadata?.nombre || user?.displayName?.split(' ')[0] || 'Atleta');
  const [apellidos, setApellidos] = useState(user?.user_metadata?.apellidos || user?.displayName?.split(' ').slice(1).join(' ') || '');
  const [phone, setPhone] = useState(user?.user_metadata?.phone || '+34 620 184 920');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const memberId = user?.id ? `GF-${user.id.substring(0, 8).toUpperCase()}` : 'GF-SOCIO-PRO';
  const joinDate = user?.createdAt ? new Date(user.createdAt).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' }) : '15 de Octubre, 2026';

  const handleSave = (e) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3500);
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-2 border-b border-white/10 pb-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#CCFF00]/10 border border-[#CCFF00]/30 text-xs font-mono text-[#CCFF00]">
          <User className="w-3.5 h-3.5" />
          <span>EXPEDIENTE DEL ATLETA · GYMFLOW OS</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-audiowide text-white">DATOS DEL USUARIO & SUSCRIPCIÓN</h2>
        <p className="text-xs text-[#c4c9ac] max-w-md mx-auto">
          Gestiona tu información personal, credenciales de acceso y estado de tu membresía.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Columna Izquierda: Datos del Usuario */}
        <div className="lg:col-span-7 bg-[#180736] border border-white/10 rounded-3xl p-6 sm:p-7 space-y-5">
          <div className="border-b border-white/10 pb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-[#CCFF00]" />
              <span>Información Personal</span>
            </h3>
            <span className="text-[10px] font-mono text-[#00E5FF]">{memberId}</span>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#c4c9ac]">Nombre</label>
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full bg-[#0D0221] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#c4c9ac]">Apellidos</label>
                <input
                  type="text"
                  value={apellidos}
                  onChange={(e) => setApellidos(e.target.value)}
                  className="w-full bg-[#0D0221] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#c4c9ac]">Correo Electrónico (Principal)</label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-[#c4c9ac] absolute left-3 top-3" />
                <input
                  type="email"
                  disabled
                  value={user?.email || 'usuario@gymflow.io'}
                  className="w-full bg-[#0D0221]/60 border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-[#c4c9ac] font-mono cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#c4c9ac]">Teléfono Móvil</label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-[#c4c9ac] absolute left-3 top-3" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#0D0221] border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none font-mono"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(204,255,0,0.3)] active:scale-95 flex items-center justify-center space-x-2"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Guardar Cambios</span>
              </button>
            </div>

            {saveSuccess && (
              <div className="p-3 bg-green-950/70 border border-green-500/40 text-green-300 text-xs rounded-xl flex items-center space-x-2 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                <span>Datos del usuario actualizados con éxito.</span>
              </div>
            )}
          </form>
        </div>

        {/* Columna Derecha: Estado de Suscripción */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#180736] border border-[#CCFF00]/40 rounded-3xl p-6 space-y-5 shadow-[0_0_20px_rgba(204,255,0,0.1)]">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-[11px] font-mono text-[#CCFF00] uppercase tracking-wider">
                MEMBRESÍA ACTIVA
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-green-500/10 text-[#00E676] text-xs font-mono font-bold border border-green-500/20">
                AL DÍA
              </span>
            </div>

            <div>
              <h3 className="text-xl font-bold text-white">Plan Black Anual</h3>
              <div className="text-2xl font-audiowide text-[#CCFF00] mt-1">$45.00 <span className="text-xs text-[#c4c9ac] font-mono">/ mes</span></div>
              <p className="text-xs text-[#c4c9ac] mt-1">
                Acceso ilimitado 24/7, torniquetes ZKTeco y Gemini AI Coach
              </p>
            </div>

            <div className="bg-[#0D0221] p-3.5 rounded-2xl border border-white/5 space-y-2 text-xs font-mono">
              <div className="flex justify-between text-[#c4c9ac]">
                <span>Próxima Renovación:</span>
                <span className="text-white font-bold">15 Noviembre 2026</span>
              </div>
              <div className="flex justify-between text-[#c4c9ac]">
                <span>Método de Pago:</span>
                <span className="text-[#00E5FF]">Tarjeta •••• 4092</span>
              </div>
              <div className="flex justify-between text-[#c4c9ac]">
                <span>Fecha de Alta:</span>
                <span className="text-white">{joinDate}</span>
              </div>
            </div>

            <div className="pt-2">
              <div className="p-3 bg-white/5 rounded-xl border border-white/10 flex items-center space-x-2.5 text-xs text-[#c4c9ac]">
                <ShieldCheck className="w-4 h-4 text-[#CCFF00] shrink-0" />
                <span>Pase habilitado para torniquetes SpeedGate #1 y #2</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
