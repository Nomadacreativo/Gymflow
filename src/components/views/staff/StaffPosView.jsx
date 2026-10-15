import React, { useState } from 'react';
import { 
  ShoppingCart, 
  CreditCard, 
  DollarSign, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Receipt,
  Minus
} from 'lucide-react';

export default function StaffPosView() {
  const products = [
    { id: 1, name: 'Pase de Acceso Diario', price: 12.00, category: 'Accesos' },
    { id: 2, name: 'Bebida Isotónica 500ml', price: 3.50, category: 'Bebidas' },
    { id: 3, name: 'Batido Proteico Whey 40g', price: 4.50, category: 'Suplementos' },
    { id: 4, name: 'Barra Energética Avena & Miel', price: 2.50, category: 'Snacks' },
    { id: 5, name: 'Toalla Microfibra Gymflow', price: 8.00, category: 'Accesorios' },
    { id: 6, name: 'Candado de Taquilla con Clave', price: 6.00, category: 'Accesorios' },
  ];

  const [cart, setCart] = useState([
    { id: 1, name: 'Pase de Acceso Diario', price: 12.00, qty: 1 }
  ]);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [successReceipt, setSuccessReceipt] = useState(null);

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return newQty > 0 ? { ...item, qty: newQty } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const total = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setSuccessReceipt({
        id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
        total: total.toFixed(2),
        method: paymentMethod === 'card' ? 'Tarjeta / TPV' : 'Efectivo',
        time: 'Justo ahora'
      });
      setCart([]);
    }, 1000);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="border-b border-white/10 pb-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-xs font-mono text-[#00E5FF] mb-2">
          <ShoppingCart className="w-3.5 h-3.5" />
          <span>TERMINAL PUNTO DE VENTA (TPV) · RECEPCIÓN</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-audiowide text-white">COBRO EN CAJA & MOSTRADOR</h2>
        <p className="text-xs text-[#c4c9ac] mt-1">
          Cobro ágil de pases del día, suplementación, bebidas y accesorios con emisión de ticket.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Catálogo de Productos */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
            Catálogo Rápido de Mostrador
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {products.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => addToCart(p)}
                className="bg-[#180736] hover:bg-[#240E4B] border border-white/10 hover:border-[#00E5FF]/40 rounded-2xl p-4 text-left transition-all active:scale-95 space-y-2 group"
              >
                <div className="text-[10px] font-mono text-[#c4c9ac] uppercase">{p.category}</div>
                <div className="text-xs font-bold text-white group-hover:text-[#00E5FF] transition-colors line-clamp-2">
                  {p.name}
                </div>
                <div className="text-base font-audiowide text-[#CCFF00]">
                  ${p.price.toFixed(2)}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Carrito y Cobro */}
        <div className="lg:col-span-5 bg-[#180736] border border-white/10 rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Receipt className="w-4 h-4 text-[#00E5FF]" />
              <span>Ticket de Cobro Actual</span>
            </h3>
            <span className="text-xs font-mono text-[#c4c9ac]">{cart.length} artículos</span>
          </div>

          {cart.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#c4c9ac]">
              El carrito está vacío. Selecciona productos para cobrar.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.id} className="bg-[#0D0221]/60 p-3 rounded-xl border border-white/5 flex items-center justify-between">
                  <div className="flex-1 pr-2">
                    <div className="text-xs font-bold text-white">{item.name}</div>
                    <div className="text-[11px] font-mono text-[#CCFF00]">${(item.price * item.qty).toFixed(2)}</div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => updateQty(item.id, -1)}
                      className="w-6 h-6 rounded-lg bg-white/10 text-white flex items-center justify-center hover:bg-white/20"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-mono font-bold text-white w-4 text-center">{item.qty}</span>
                    <button
                      onClick={() => updateQty(item.id, 1)}
                      className="w-6 h-6 rounded-lg bg-white/10 text-white flex items-center justify-center hover:bg-white/20"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-400 hover:text-red-300 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Resumen Total */}
          <div className="pt-3 border-t border-white/10 space-y-3">
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-[#c4c9ac] uppercase font-mono">Total a Cobrar:</span>
              <span className="text-2xl font-audiowide text-[#CCFF00]">${total.toFixed(2)}</span>
            </div>

            {/* Selector de Método de Pago */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center space-x-1.5 ${
                  paymentMethod === 'card' ? 'bg-[#00E5FF] text-[#0D0221] border-[#00E5FF]' : 'bg-[#0D0221] text-[#c4c9ac] border-white/10'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Tarjeta / TPV</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('cash')}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center space-x-1.5 ${
                  paymentMethod === 'cash' ? 'bg-[#00E5FF] text-[#0D0221] border-[#00E5FF]' : 'bg-[#0D0221] text-[#c4c9ac] border-white/10'
                }`}
              >
                <DollarSign className="w-3.5 h-3.5" />
                <span>Efectivo</span>
              </button>
            </div>

            {/* Botón de Cobro Primario */}
            <button
              onClick={handleCheckout}
              disabled={cart.length === 0 || isProcessing}
              className="w-full py-3.5 rounded-2xl bg-[#CCFF00] hover:bg-[#abd600] text-[#0D0221] font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(204,255,0,0.3)] disabled:opacity-50 active:scale-95 flex items-center justify-center space-x-2"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>{isProcessing ? 'Procesando Pago...' : `Cobrar $${total.toFixed(2)}`}</span>
            </button>
          </div>

          {/* Notificación de Cobro Exitoso */}
          {successReceipt && (
            <div className="p-4 bg-green-950/70 border border-green-500/50 rounded-2xl text-xs text-green-300 space-y-1 animate-fadeIn">
              <div className="flex items-center space-x-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <span>¡Cobro completado con éxito!</span>
              </div>
              <p className="text-[11px] font-mono text-green-300/80">
                Ticket: {successReceipt.id} · Importe: ${successReceipt.total} ({successReceipt.method})
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
