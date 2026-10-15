import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { exchangeCodeForTokens, OAUTH_CONFIG } from '../lib/oauth';
import { useAuth } from '../context/AuthContext';
import { CheckCircle2, Loader2, AlertCircle, ShieldAlert, ArrowLeft } from 'lucide-react';

export default function AuthCallback() {
  const navigate = useNavigate();
  const { syncOAuthSession } = useAuth();
  const [message, setMessage] = useState('Iniciando verificación de credenciales...');
  const [detail, setDetail] = useState('');
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'

  useEffect(() => {
    let isMounted = true;

    async function handleAuth() {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const state = urlParams.get('state');
      const errorParam = urlParams.get('error');
      const errorDescription = urlParams.get('error_description');

      // 1. Error directo devuelto por el servidor OAuth
      if (errorParam) {
        if (isMounted) {
          setStatus('error');
          setMessage(`Error devuelto por OAuth: ${errorParam}`);
          setDetail(
            errorDescription ||
              'El proveedor OAuth rechazó o canceló la solicitud de autorización.'
          );
        }
        return;
      }

      // 2. Flujo OAuth 2.1 / OIDC: código de autorización y state presentes
      if (code) {
        try {
          if (!state) {
            throw new Error('Parámetro state ausente en la redirección. Posible fallo de protocolo.');
          }

          if (isMounted) {
            setMessage('Validando state y canjeando código de autorización con PKCE...');
          }

          // Intercambiar authorization code por tokens usando PKCE (code_verifier)
          const { tokens, userClaims } = await exchangeCodeForTokens(code, state);

          if (isMounted) {
            setMessage('Sincronizando sesión y reclamaciones OpenID Connect...');
          }

          // Sincronizar tokens con el contexto y con Supabase JS
          if (syncOAuthSession) {
            await syncOAuthSession(tokens, userClaims);
          }

          if (isMounted) {
            setStatus('success');
            setMessage('¡Autenticación OAuth 2.1 completada con éxito!');
            setDetail(
              userClaims?.email
                ? `Bienvenido, ${userClaims.email}`
                : 'Sesión verificada mediante PKCE. Redirigiendo a Gymflow...'
            );

            // Limpiar la URL de los query params
            window.history.replaceState({}, document.title, window.location.pathname);

            setTimeout(() => {
              navigate('/', { replace: true });
            }, 1800);
          }
        } catch (err) {
          if (isMounted) {
            setStatus('error');
            setMessage('Fallo en el flujo OAuth 2.1 / OIDC');
            setDetail(err.message || 'Error desconocido durante el canje de tokens.');
          }
        }
        return;
      }

      // 3. Flujo alternativo: Verificación de confirmación de email estándar de Supabase
      try {
        if (isMounted) {
          setMessage('Verificando enlace de correo o sesión existente en Supabase...');
        }

        const res = await supabase.auth.getSession();
        const session = res?.data?.session;
        const supabaseErr = res?.error;

        if (supabaseErr) {
          throw supabaseErr;
        }

        if (session) {
          if (isMounted) {
            setStatus('success');
            setMessage('¡Correo confirmado y sesión iniciada correctamente!');
            setDetail('Redirigiendo a la pantalla principal...');
            setTimeout(() => {
              navigate('/', { replace: true });
            }, 1800);
          }
        } else {
          // Si no hay ni código OAuth ni sesión activa
          if (isMounted) {
            setStatus('error');
            setMessage('Código de autorización (code) ausente');
            setDetail(
              'No se detectaron parámetros de autorización OAuth (code / state) ni una sesión activa.'
            );
          }
        }
      } catch (err) {
        if (isMounted) {
          setStatus('error');
          setMessage('Error al verificar sesión');
          setDetail(err.message || 'No fue posible validar el usuario.');
        }
      }
    }

    handleAuth();

    return () => {
      isMounted = false;
    };
  }, [navigate, syncOAuthSession]);

  return (
    <div className="min-h-screen bg-[#140039] text-white flex items-center justify-center p-4 font-lexend">
      <div className="max-w-md w-full bg-[#1a0046] border border-[#35007f] rounded-3xl p-8 text-center space-y-6 shadow-2xl relative overflow-hidden">
        {/* Glow de fondo */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#c3f400]/20 rounded-full blur-2xl pointer-events-none" />

        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#c3f400]/10 border border-[#c3f400]/30 mx-auto">
          {status === 'loading' && <Loader2 className="w-8 h-8 text-[#c3f400] animate-spin" />}
          {status === 'success' && <CheckCircle2 className="w-8 h-8 text-[#c3f400]" />}
          {status === 'error' && <ShieldAlert className="w-8 h-8 text-[#ffb4ab]" />}
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-audiowide text-white tracking-wide">
            {status === 'error' ? 'ERROR DE AUTENTICACIÓN' : 'OAUTH 2.1 / OIDC'}
          </h2>
          <p className="text-sm font-semibold text-[#eaddff]">
            {message}
          </p>
          {detail && (
            <p className="text-xs text-[#c4c9ac] leading-relaxed bg-[#140039]/60 p-3 rounded-xl border border-[#35007f]">
              {detail}
            </p>
          )}
        </div>

        <div className="pt-2">
          <button
            onClick={() => navigate('/', { replace: true })}
            className="w-full bg-[#c3f400] hover:bg-[#abd600] text-[#140039] font-black py-3.5 px-4 rounded-full text-xs uppercase tracking-wider transition-all shadow-glow-lime active:scale-98 flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a la Pantalla Principal</span>
          </button>
        </div>
      </div>
    </div>
  );
}
