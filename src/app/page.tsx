'use client';
import PurchaseManager from '@/components/transactions/PurchaseManager';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col">
      <div className="flex-1 p-6">
        <PurchaseManager />
      </div>
      
      {/* FOOTER CORREGIDO */}
      <footer className="bg-slate-800 text-white py-6 mt-8">
        <div className="container mx-auto px-6 text-center space-y-2">
          <p className="text-sm font-semibold">Copyright 2026. Tecnología Inteligente para tu Negocio</p>
          <p className="text-sm">Contacto WhatsApp: <span className="font-bold text-emerald-400">7225468979</span></p>
        </div>
      </footer>
    </div>
  );
}
