import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { CheckCircle2, Loader2, ShieldAlert, ArrowLeft } from 'lucide-react';

export default function AuthCallback() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('Verificando credenciales de acceso...');
  const [detail, setDetail] = useState('');
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'

  useEffect(() => {
    let isMounted = true;

    async function handleAuth() {
      if (!supabase) {
        if (isMounted) {
          setStatus('error');
          setMessage('Supabase no está configurado en este entorno.');
          setDetail('Configura VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY antes de iniciar sesión.');
        }
        return;
      }

      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const errorParam = urlParams.get('error');
      const errorDescription = urlParams.get('error_description');

      if (errorParam) {
        if (isMounted) {
          setStatus('error');
          setMessage(`Autorización rechazada (${errorParam})`);
          setDetail(errorDescription || 'El proveedor de identidad canceló la solicitud.');
        }
        return;
      }

      try {
        if (code) {
          if (isMounted) {
            setMessage('Intercambiando código de autorización con Supabase Auth...');
          }
          const { error: exchangeErr } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeErr) throw exchangeErr;
          window.history.replaceState({}, document.title, window.location.pathname);
        }

        const { data, error: sessionErr } = await supabase.auth.getSession();
        if (sessionErr) throw sessionErr;

        if (data?.session) {
          if (isMounted) {
            setStatus('success');
            setMessage('Sesión verificada correctamente');
            setDetail(
              data.session.user?.email
                ? `Bienvenido, ${data.session.user.email}. Redirigiendo a Gymflow...`
                : 'Redirigiendo a Gymflow...'
            );
            setTimeout(() => {
              navigate('/', { replace: true });
            }, 1200);
          }
        } else if (isMounted) {
          setStatus('error');
          setMessage('No se detectó una sesión activa');
          setDetail('El enlace expiró o ya fue utilizado. Regresa e intenta iniciar sesión nuevamente.');
        }
      } catch (err) {
        if (isMounted) {
          setStatus('error');
          setMessage('No se pudo completar la autenticación');
          setDetail(err.message || 'Error inesperado al validar credenciales.');
        }
      }
    }

    handleAuth();
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  return (
    <div className="min-h-screen bg-[#0D0221] text-white flex items-center justify-center p-4 font-sans">
      <div className="max-w-md w-full bg-[#180736] border border-white/15 rounded-3xl p-8 text-center space-y-6 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#CCFF00]/15 rounded-full blur-2xl pointer-events-none" />

        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#240E4B] border border-[#CCFF00]/30 mx-auto">
          {status === 'loading' && <Loader2 className="w-8 h-8 text-[#CCFF00] animate-spin" />}
          {status === 'success' && <CheckCircle2 className="w-8 h-8 text-[#00E676]" />}
          {status === 'error' && <ShieldAlert className="w-8 h-8 text-[#FF1744]" />}
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-audiowide uppercase text-white tracking-wide">
            {status === 'error' ? 'ERROR DE ACCESO' : 'VERIFICACIÓN GYMFLOW'}
          </h2>
          <p className="text-sm font-semibold text-[#eaddff]">{message}</p>
          {detail && (
            <p className="text-xs text-[#c4c9ac] leading-relaxed bg-[#0D0221] p-3 rounded-xl border border-white/10">
              {detail}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate('/', { replace: true })}
          className="w-full bg-[#CCFF00] hover:bg-[#b8e600] text-[#0D0221] font-black py-3.5 px-4 rounded-full text-xs uppercase tracking-wider transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al Inicio</span>
        </button>
      </div>
    </div>
  );
}
