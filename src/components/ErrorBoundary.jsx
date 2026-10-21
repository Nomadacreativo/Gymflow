import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Gymflow ErrorBoundary capturó un error:', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0D0221] text-[#eaddff] font-lexend flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#180736] border border-[#FF1744]/40 rounded-3xl p-8 text-center space-y-4 shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-[#FF1744]/10 border border-[#FF1744]/30 text-[#FF1744] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-audiowide text-white">REINICIO DE SISTEMA</h2>
            <p className="text-xs text-[#c4c9ac] leading-relaxed">
              Se produjo una interrupción en el renderizado del componente. Pulsa el botón inferior para restaurar el estado.
            </p>
            <button
              onClick={this.handleReload}
              className="w-full py-3.5 px-6 rounded-2xl bg-[#CCFF00] text-[#0D0221] font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(204,255,0,0.3)] transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Restaurar Aplicación</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
