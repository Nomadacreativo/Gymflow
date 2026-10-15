import React from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  Calendar, 
  ArrowUpRight, 
  Download, 
  ShoppingBag, 
  Receipt,
  CreditCard
} from 'lucide-react';

export default function AdminSalesView() {
  const transactions = [
    { id: 'TX-9481', concept: 'Renovación Plan Black Anual', user: 'Carlos Silva', method: 'Tarjeta Crédito', amount: '$45.00', status: 'Liquidado', time: 'Hoy 17:40' },
    { id: 'TX-9480', concept: 'Pase de Día + Bebida Isotónica', user: 'Marcos Pérez', method: 'Efectivo / Caja', amount: '$15.50', status: 'Liquidado', time: 'Hoy 16:15' },
    { id: 'TX-9479', concept: 'Proteína Whey Isolate 2kg', user: 'Valeria Gómez', method: 'Tarjeta Débito', amount: '$68.00', status: 'Liquidado', time: 'Hoy 14:20' },
    { id: 'TX-9478', concept: 'Inscripción Plan VIP Mensual', user: 'Esteban Morales', method: 'Transferencia Directa', amount: '$55.00', status: 'Liquidado', time: 'Hoy 11:05' },
    { id: 'TX-9477', concept: 'Pack 5 Sesiones Entrenador Personal', user: 'Camila Torres', method: 'Tarjeta Crédito', amount: '$120.00', status: 'Liquidado', time: 'Ayer 19:30' },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-audiowide text-white">VENTAS & FLUJO FINANCIERO</h2>
          <p className="text-xs text-[#c4c9ac] mt-1">
            Libro diario de ingresos, cobros en mostrador, pagos recurrentes y facturación electrónica.
          </p>
        </div>

        <button className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold border border-white/15 flex items-center space-x-2 transition-all">
          <Download className="w-4 h-4 text-[#CCFF00]" />
          <span>Exportar Informe Contable (CSV)</span>
        </button>
      </div>

      {/* Tarjetas de Resumen Financiero */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#180736] border border-white/10 rounded-2xl p-5 space-y-1">
          <span className="text-xs font-mono text-[#c4c9ac] uppercase">Ingresos de Hoy</span>
          <div className="text-3xl font-audiowide text-[#CCFF00]">$1,280.50</div>
          <span className="text-[11px] text-[#00E676] font-mono flex items-center">
            <ArrowUpRight className="w-3 h-3 mr-0.5" />
            +8.3% vs. mismo día semana pasada
          </span>
        </div>

        <div className="bg-[#180736] border border-white/10 rounded-2xl p-5 space-y-1">
          <span className="text-xs font-mono text-[#c4c9ac] uppercase">Cobros del Mes</span>
          <div className="text-3xl font-audiowide text-white">$14,850.00</div>
          <span className="text-[11px] text-[#c4c9ac] font-mono">Meta mensual cumplida en un 94%</span>
        </div>

        <div className="bg-[#180736] border border-white/10 rounded-2xl p-5 space-y-1">
          <span className="text-xs font-mono text-[#c4c9ac] uppercase">Caja Mostrador / POS</span>
          <div className="text-3xl font-audiowide text-[#00E5FF]">$342.50</div>
          <span className="text-[11px] text-[#c4c9ac] font-mono">Turno de recepción actual</span>
        </div>
      </div>

      {/* Tabla de Transacciones */}
      <div className="bg-[#180736] border border-white/10 rounded-3xl overflow-hidden">
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <Receipt className="w-4 h-4 text-[#CCFF00]" />
            <span>Últimos Movimientos Registrados</span>
          </h3>
          <span className="text-xs font-mono text-[#c4c9ac]">Conexión encriptada SSL</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-[#0D0221]/50 text-[11px] font-mono uppercase text-[#c4c9ac]">
                <th className="py-3 px-4">Referencia</th>
                <th className="py-3 px-4">Concepto</th>
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">Método</th>
                <th className="py-3 px-4">Importe</th>
                <th className="py-3 px-4 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4 font-mono text-[#c4c9ac]">{tx.id}</td>
                  <td className="py-3 px-4 font-bold text-white">{tx.concept}</td>
                  <td className="py-3 px-4 text-white">{tx.user}</td>
                  <td className="py-3 px-4 text-[#c4c9ac]">{tx.method}</td>
                  <td className="py-3 px-4 font-mono font-bold text-[#CCFF00]">{tx.amount}</td>
                  <td className="py-3 px-4 text-right">
                    <span className="px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 font-bold text-[10px] border border-green-500/20">
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
