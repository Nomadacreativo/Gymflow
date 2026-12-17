import React, { useState } from 'react';
import { Bot, Sparkles, Send } from 'lucide-react';
import { apiRequest } from '../../../services/apiClient';

export default function AdminGeminiView() {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleAsk = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/api/gemini/admin/insights', {
        method: 'POST',
        body: { question: question.trim() || 'Resume el estado financiero actual y acciones prioritarias.' }
      });
      setResult(res);
    } catch (err) {
      setError(err.message || 'No se pudo consultar el asistente administrativo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="border-b border-white/10 pb-5">
        <h1 className="text-xl sm:text-2xl font-audiowide text-white uppercase flex items-center gap-2.5">
          <Bot className="w-6 h-6 text-[#CCFF00]" />
          <span>ASISTENTE GEMINI ADMIN</span>
        </h1>
        <p className="text-xs text-[#c4c9ac] mt-1">
          Análisis exclusivo para dirección general basado en tus métricas reales de PostgreSQL.
        </p>
      </div>

      <form onSubmit={handleAsk} className="bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-4">
        <label className="text-xs font-semibold text-[#c4c9ac] block">
          Consulta estratégica sobre retención, ingresos o capacidad
        </label>
        <textarea
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ej. ¿Qué acciones debo tomar este mes para elevar la retención y el MRR de mi sede?"
          className="w-full bg-[#240E4B] border border-white/10 rounded-2xl p-3.5 text-xs text-white placeholder-[#c4c9ac]/50 focus:outline-none focus:border-[#CCFF00]"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 rounded-full bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-black text-xs uppercase tracking-wider inline-flex items-center gap-2 disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          <span>{loading ? 'Analizando PostgreSQL...' : 'Generar análisis'}</span>
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-2xl bg-[#FF1744]/10 border border-[#FF1744]/40 text-xs text-[#ffb4ab]">
          {error}
        </div>
      )}

      {result && (
        <div className="bg-[#180736] border border-[#CCFF00]/30 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between text-[11px] font-mono text-[#c4c9ac]">
            <span className="inline-flex items-center gap-1.5 text-[#CCFF00]">
              <Sparkles className="w-3.5 h-3.5" />
              Modelo: {result.modelUsed}
            </span>
            <span className="tabular-nums">
              Socios activos: {result.metricsSnapshot?.activeMembers ?? 0} · Ingresos: $
              {(result.metricsSnapshot?.totalRevenue ?? 0).toFixed(2)}
            </span>
          </div>

          <p className="text-sm text-white leading-relaxed">{result.insight?.summary}</p>

          {Array.isArray(result.insight?.recommendations) && result.insight.recommendations.length > 0 && (
            <ul className="space-y-2 pt-2">
              {result.insight.recommendations.map((rec, idx) => (
                <li
                  key={idx}
                  className="p-3 rounded-2xl bg-[#0D0221] border border-white/10 text-xs text-[#eaddff]"
                >
                  {rec}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
