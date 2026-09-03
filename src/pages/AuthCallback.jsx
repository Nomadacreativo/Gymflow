import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { CheckCircle2, Loader2, AlertCircle, Dumbbell } from 'lucide-react';

export default function AuthCallback() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('Confirmando correo y autenticando con Supabase...');
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'

  useEffect(() => {
    let isMounted = true;

    async function handleCallback() {
      try {
        // Obtener la sesión después de que Supabase procesa el hash/código de URL
        const {
          data: { session },
          error
        } = await supabase.auth.getSession();

        if (error) {
          if (isMounted) {
            setStatus('error');
            setMessage('Error de confirmación: ' + error.message);
          }
          return;
        }

        if (session) {
          if (isMounted) {
            setStatus('success');
            setMessage('¡Correo confirmado y sesión iniciada correctamente! Redirigiendo a Gymflow...');
            setTimeout(() => {
              navigate('/', { replace: true });
            }, 2000);
          }
        } else {
          // Si no hay sesión inmediata pero el enlace era válido
          if (isMounted) {
            setStatus('success');
            setMessage('El correo fue confirmado exitosamente. Ya puedes iniciar sesión en Gymflow.');
          }
        }
      } catch (err) {
        if (isMounted) {
          setStatus('error');
          setMessage('No se pudo verificar el enlace: ' + (err.message || 'Error desconocido'));
        }
      }
    }

    handleCallback();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  return (
    <div className="min-h-screen bg-[#140039] text-white flex items-center justify-center p-4 font-lexend">
      <div className="max-w-md w-full bg-[#1a0046] border border-[#35007f] rounded-3xl p-8 text-center space-y-6 shadow-2xl relative overflow-hidden">
        {/* Glow */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#c3f400]/20 rounded-full blur-2xl pointer-events-none" />

        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#c3f400]/10 border border-[#c3f400]/30 mx-auto">
          {status === 'loading' && <Loader2 className="w-8 h-8 text-[#c3f400] animate-spin" />}
          {status === 'success' && <CheckCircle2 className="w-8 h-8 text-[#c3f400]" />}
          {status === 'error' && <AlertCircle className="w-8 h-8 text-[#ffb4ab]" />}
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-audiowide text-white tracking-wide">
            {status === 'error' ? 'VERIFICACIÓN FALLIDA' : 'GYMFLOW AUTH'}
          </h2>
          <p className="text-xs text-[#c4c9ac] leading-relaxed">
            {message}
          </p>
        </div>

        <div className="pt-2">
          <button
            onClick={() => navigate('/', { replace: true })}
            className="w-full bg-[#c3f400] hover:bg-[#abd600] text-[#140039] font-black py-3.5 px-4 rounded-full text-xs uppercase tracking-wider transition-all shadow-glow-lime active:scale-98"
          >
            Ir a la Pantalla Principal
          </button>
        </div>
      </div>
    </div>
  );
}
