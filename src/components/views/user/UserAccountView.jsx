import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, ShieldCheck, CheckCircle2, Save, AlertCircle } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { apiRequest } from '../../../services/apiClient';

export default function UserAccountView() {
  const { user } = useAuth();

  const [fullName, setFullName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState(user?.user_metadata?.phone || '');
  const [member, setMember] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function loadProfile() {
      try {
        const res = await apiRequest('/api/me');
        if (mounted && res?.member) {
          setMember(res.member);
          setFullName(res.member.full_name || user?.displayName || '');
          setPhone(res.member.phone || '');
        }
      } catch {
        // Perfil de socio aún no vinculado
      }
    }
    loadProfile();
    return () => {
      mounted = false;
    };
  }, [user?.displayName]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    setSaveSuccess(false);
    try {
      const res = await apiRequest('/api/me', {
        method: 'PATCH',
        body: {
          full_name: fullName.trim(),
          phone: phone.trim() || null
        }
      });
      if (res?.member) setMember(res.member);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 5000);
    } catch (err) {
      setSaveError(err.message || 'No se pudieron guardar los cambios.');
    } finally {
      setSaving(false);
    }
  };

  const memberCode = member?.id
    ? `GF-${member.id.substring(0, 8).toUpperCase()}`
    : user?.id
      ? `USR-${user.id.substring(0, 8).toUpperCase()}`
      : 'SIN VINCULAR';

  const planPrice = member?.plan?.price_cents
    ? (member.plan.price_cents / 100).toLocaleString('es-MX', { style: 'currency', currency: member.plan.currency || 'MXN' })
    : null;

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
      <div className="text-center space-y-2 border-b border-white/10 pb-5">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#240E4B] border border-[#CCFF00]/30 text-xs font-mono text-[#CCFF00]">
          <User className="w-3.5 h-3.5" />
          <span>MI MEMBRESÍA Y DATOS PERSONALES</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-audiowide uppercase text-white">MI CUENTA</h2>
        <p className="text-xs text-[#c4c9ac] max-w-md mx-auto">
          Consulta el estado real de tu suscripción y actualiza tus datos de contacto.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-5">
          <div className="border-b border-white/10 pb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-[#CCFF00]" />
              <span>Información Personal</span>
            </h3>
            <span className="text-[10px] font-mono text-[#00E5FF]">{memberCode}</span>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#c4c9ac]">Nombre Completo</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-[#240E4B] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#c4c9ac]">Correo Electrónico</label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-[#c4c9ac] absolute left-3 top-3" />
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full bg-[#0D0221] border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-[#c4c9ac] font-mono cursor-not-allowed"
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
                  placeholder="Ingresa tu teléfono"
                  className="w-full bg-[#240E4B] border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white focus:border-[#CCFF00] focus:outline-none font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 px-4 rounded-2xl bg-[#CCFF00] hover:bg-[#b8e600] text-[#0D0221] font-black text-xs uppercase tracking-wider transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Guardando...' : 'Guardar Cambios'}</span>
            </button>

            {saveSuccess && (
              <div className="p-3 bg-[#00E676]/10 border border-[#00E676]/40 text-[#00E676] text-xs rounded-xl flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Perfil actualizado correctamente en PostgreSQL.</span>
              </div>
            )}

            {saveError && (
              <div className="p-3 bg-[#FF1744]/10 border border-[#FF1744]/40 text-[#FF1744] text-xs rounded-xl flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{saveError}</span>
              </div>
            )}
          </form>
        </div>

        {/* Estado de Membresía Real */}
        <div className="lg:col-span-5">
          <div className="bg-[#180736] border border-[#CCFF00]/35 rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-[11px] font-mono text-[#CCFF00] uppercase tracking-wider">
                ESTADO DE SUSCRIPCIÓN
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold uppercase border ${
                  member?.status === 'activo'
                    ? 'bg-[#00E676]/10 text-[#00E676] border-[#00E676]/30'
                    : 'bg-[#FFAB00]/10 text-[#FFAB00] border-[#FFAB00]/30'
                }`}
              >
                {member?.status || 'Sin expediente'}
              </span>
            </div>

            {member?.plan ? (
              <>
                <div>
                  <h3 className="text-xl font-bold text-white">{member.plan.name}</h3>
                  {planPrice && (
                    <div className="text-2xl font-mono tabular-nums font-black text-[#CCFF00] mt-1">
                      {planPrice}{' '}
                      <span className="text-xs text-[#c4c9ac] font-normal">
                        /{' '}
                        {{
                          monthly: 'mes',
                          quarterly: 'trimestre',
                          annual: 'año',
                          day_pass: 'día'
                        }[member.plan.billing_cycle] || member.plan.billing_cycle}
                      </span>
                    </div>
                  )}
                </div>

                <div className="bg-[#0D0221] p-3.5 rounded-2xl border border-white/5 space-y-2 text-xs font-mono">
                  <div className="flex justify-between text-[#c4c9ac]">
                    <span>Vigencia hasta:</span>
                    <span className="text-white font-bold tabular-nums">
                      {member.valid_until
                        ? new Date(member.valid_until).toLocaleDateString('es-ES', { dateStyle: 'medium' })
                        : 'Sin fecha límite'}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#c4c9ac]">
                    <span>Alta registrada:</span>
                    <span className="text-white tabular-nums">
                      {member.created_at
                        ? new Date(member.created_at).toLocaleDateString('es-ES', { dateStyle: 'medium' })
                        : '—'}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-[#0D0221] p-4 rounded-2xl border border-dashed border-white/15 text-xs text-[#c4c9ac] space-y-1.5">
                <p className="text-white font-semibold">Membresía pendiente de vinculación</p>
                <p>
                  Acude a recepción para activar tu plan mensual y vincular tu expediente biométrico a esta cuenta.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
