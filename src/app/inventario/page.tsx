'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { transaccionDetallesColumns, materialesTable, materialesColumns } from '@/lib/schema';

export default function InventarioPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarInventario = async () => {
    setLoading(true);
    setError(null);
    try {
      const colPeso = transaccionDetallesColumns.peso;
      const colMaterialId = transaccionDetallesColumns.material_id;
      const colNombre = materialesColumns.nombre;

      const { data: detalles, error: errDetalles } = await supabase
        .from('transaccion_detalles')
        .select(`${colMaterialId}, ${colPeso}, ${materialesTable}(${colNombre})`);

      if (errDetalles) {
        console.error('Error de Supabase:', errDetalles);
        setError(errDetalles.message);
        setLoading(false);
        return;
      }

      const rows = (detalles ?? []) as Array<Record<string, any>>;
      const porMaterial: Record<string, number> = {};
      for (const row of rows) {
        const matRow = row[materialesTable] as Record<string, any> | null | undefined;
        const nombreMaterial =
          matRow && typeof matRow === 'object' && colNombre in matRow
            ? String((matRow as Record<string, any>)[colNombre] ?? '').trim()
            : '';
        if (!nombreMaterial) continue;
        const p = Number(row[colPeso] ?? row['peso']) || 0;
        porMaterial[nombreMaterial] = (porMaterial[nombreMaterial] ?? 0) + p;
      }

      const itemsConStock = Object.entries(porMaterial)
        .filter(([, total]) => total > 0)
        .map(([material, stock_actual]) => ({ material, stock_actual }))
        .sort((a, b) => a.material.localeCompare(b.material));

      setItems(itemsConStock);
    } catch (e: any) {
      console.error('Error general:', e);
      setError(e.message || 'Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarInventario();
    
    // Auto-refresh cada 30 segundos
    const interval = setInterval(cargarInventario, 30000);
    return () => clearInterval(interval);
  }, []);

  // Calcular peso total global
  const pesoTotalGlobal = items.reduce((acc, item) => {
    const peso = Number(item.stock_actual) || 0;
    return acc + peso;
  }, 0);

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="text-center">
        <div className="text-xl font-bold text-slate-600 mb-4">Cargando inventario...</div>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
      </div>
    </div>
  );
  
  if (error) return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="bg-red-50 border-2 border-red-200 rounded-xl p-8 max-w-md">
        <div className="text-xl font-bold text-red-600 mb-2">Error al cargar inventario</div>
        <div className="text-sm text-red-500">{error}</div>
        <button 
          onClick={cargarInventario}
          className="mt-4 bg-red-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-red-700"
        >
          Reintentar
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col">
      <div className="flex-1 p-6">
        <div className="bg-white rounded-xl shadow-md border border-slate-200 p-8">
          <div className="flex justify-between items-center mb-6 border-b-2 border-indigo-500 pb-4">
            <h2 className="text-2xl font-black text-slate-700 uppercase tracking-tighter">
              📊 EXISTENCIAS REALES
            </h2>
            <button 
              onClick={cargarInventario}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2 rounded-lg transition-colors disabled:bg-gray-400"
            >
              🔄 ACTUALIZAR
            </button>
          </div>
          
          {items.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-xl text-slate-500 mb-4">No hay materiales con stock en el inventario</p>
              <p className="text-sm text-slate-400">Los materiales aparecerán aquí después de procesar transacciones</p>
            </div>
          ) : (
            <>
              <div className="mb-4 text-sm text-slate-500">
                Mostrando <span className="font-bold text-indigo-600">{items.length}</span> materiales con stock
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-slate-700 text-white">
                    <tr>
                      <th className="px-6 py-4 text-left font-bold uppercase tracking-wider">#</th>
                      <th className="px-6 py-4 text-left font-bold uppercase tracking-wider">Material</th>
                      <th className="px-6 py-4 text-right font-bold uppercase tracking-wider">Stock (kg)</th>
                      <th className="px-6 py-4 text-right font-bold uppercase tracking-wider text-xs">Origen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {items.map((item, index) => {
                      const stockActual = Number(item.stock_actual) || 0;
                      return (
                        <tr key={item.material} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 text-slate-500 font-semibold">{index + 1}</td>
                          <td className="px-6 py-4 font-semibold text-slate-700">{item.material}</td>
                          <td className="px-6 py-4 text-right font-black text-indigo-600">
                            {stockActual.toFixed(2)} kg
                          </td>
                          <td className="px-6 py-4 text-right text-xs text-slate-500">Transacciones</td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="bg-slate-800 text-white">
                    <tr>
                      <td colSpan={2} className="px-6 py-5 font-black text-lg uppercase">PESO TOTAL (kg)</td>
                      <td className="px-6 py-5 text-right font-black text-2xl text-emerald-400">
                        {pesoTotalGlobal.toFixed(2)} kg
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      {/* FOOTER */}
      <footer className="bg-slate-800 text-white py-6 mt-8">
        <div className="container mx-auto px-6 text-center space-y-2">
          <p className="text-sm font-semibold">Copyright 2026. Tecnología Inteligente para tu Negocio</p>
          <p className="text-sm">Contacto WhatsApp: <span className="font-bold text-emerald-400">7225468979</span></p>
        </div>
      </footer>
    </div>
  );
}
