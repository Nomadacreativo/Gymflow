import React from 'react';
import { 
  CreditCard, 
  Check, 
  Sparkles, 
  TrendingUp, 
  ShieldCheck, 
  AlertCircle,
  Plus
} from 'lucide-react';

export default function AdminSubscriptionsView() {
  const plans = [
    {
      id: 'black',
      name: 'Plan Black Anual',
      price: '$45 / mes',
      billing: 'Facturación anual ($540)',
      subscribers: 210,
      mrrContribution: '$9,450',
      popular: true,
      features: [
        'Acceso ilimitado 24/7 a todas las sedes',
        'Acceso biométrico ZKTeco prioritario',
        'Gemini AI Coach con rutinas dinámicas',
        'Zona Wellness, Sauna y recuperación',
        '2 pases de invitado por mes'
      ]
    },
    {
      id: 'vip',
      name: 'Plan VIP Mensual',
      price: '$55 / mes',
      billing: 'Sin permanencia',
      subscribers: 98,
      mrrContribution: '$5,390',
      popular: false,
      features: [
        'Acceso ilimitado a sede central',
        'Pase digital QR con token rotativo',
        'Clases grupales ilimitadas',
        'Evaluación de composición corporal'
      ]
    },
    {
      id: 'corporate',
      name: 'Convenio Corporativo',
      price: '$38 / usuario',
      billing: 'Empresas asociadas',
      subscribers: 40,
      mrrContribution: '$1,520',
      popular: false,
      features: [
        'Acceso en horario diurno y valle',
        'Acceso por reconocimiento facial',
        'Facturación B2B consolidada mensual'
      ]
    }
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-audiowide text-white">PLANES & SUSCRIPCIONES</h2>
          <p className="text-xs text-[#c4c9ac] mt-1">
            Configuración de tarifas, contratos recurrentes y políticas de cobro en pasarelas integradas.
          </p>
        </div>

        <button className="px-4 py-2.5 rounded-xl bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] text-xs font-black flex items-center space-x-1.5 shadow-[0_0_12px_rgba(204,255,0,0.3)]">
          <Plus className="w-4 h-4" />
          <span>Crear Nuevo Plan</span>
        </button>
      </div>

      {/* Grid de Planes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((p) => (
          <div 
            key={p.id}
            className={`bg-[#180736] rounded-3xl p-6 sm:p-7 space-y-6 relative border transition-all ${
              p.popular ? 'border-[#CCFF00] shadow-[0_0_20px_rgba(204,255,0,0.15)]' : 'border-white/10'
            }`}
          >
            {p.popular && (
              <span className="absolute top-4 right-4 text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-[#CCFF00] text-[#0D0221]">
                Más Vendido
              </span>
            )}

            <div>
              <h3 className="text-xl font-bold text-white">{p.name}</h3>
              <div className="text-2xl font-audiowide text-[#CCFF00] mt-2">{p.price}</div>
              <div className="text-xs text-[#c4c9ac] font-mono">{p.billing}</div>
            </div>

            <div className="p-3 bg-[#0D0221]/50 rounded-2xl border border-white/5 space-y-1 font-mono text-xs">
              <div className="flex justify-between text-[#c4c9ac]">
                <span>Socios inscritos:</span>
                <span className="text-white font-bold">{p.subscribers}</span>
              </div>
              <div className="flex justify-between text-[#c4c9ac]">
                <span>Aporte al MRR:</span>
                <span className="text-[#00E676] font-bold">{p.mrrContribution}</span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <span className="text-[11px] font-mono text-[#c4c9ac] uppercase block">Beneficios incluidos:</span>
              {p.features.map((feat, i) => (
                <div key={i} className="flex items-start space-x-2 text-xs text-white">
                  <Check className="w-3.5 h-3.5 text-[#CCFF00] shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/10">
              <button className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold text-xs border border-white/10 transition-colors">
                Editar Tarifas & Parámetros
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
