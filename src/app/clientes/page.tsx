'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { clientesColumns } from '@/lib/schema';

const CLIENTE_STORAGE_KEY = 'acme-cliente-seleccionado';

export default function ClientesPage() {
  const router = useRouter();
  const [clientes, setClientes] = useState<any[]>([]);
  const [transacciones, setTransacciones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarClientes = async () => {
    setLoading(true);
    setError(null);
    try {
      const colNombre = clientesColumns.nombre;
      const { data, error: err } = await supabase
        .from('clientes')
        .select(`id, ${colNombre}, rfc, contacto, calle, colonia, cp, telefono, celular, email, regimen_fiscal, uso_cfdi, es_publico_general`)
        .order(colNombre);

      if (err) {
        setError(err.message);
        setClientes([]);
      } else {
        setClientes(data || []);
      }
    } catch (e: any) {
      setError(e.message || 'Error al cargar clientes');
      setClientes([]);
    } finally {
      setLoading(false);
    }
  };

  const cargarTransacciones = async () => {
    try {
      const { data, error: err } = await supabase
        .from('transacciones')
        .select('id, folio, total_peso, total_pagar, cliente_id, clientes(razon_social)')
        .order('id', { ascending: false })
        .limit(50);
      if (!err) setTransacciones(data || []);
    } catch {
      setTransacciones([]);
    }
  };

  useEffect(() => {
    cargarClientes();
    cargarTransacciones();
  }, []);

  const usarCliente = (c: any) => {
    try {
      const colNombre = clientesColumns.nombre;
      const nombre = c[colNombre] ?? c.nombre ?? '';
      sessionStorage.setItem(CLIENTE_STORAGE_KEY, JSON.stringify({
        nombre,
        rfc: c.rfc ?? '',
        cp: c.cp ?? '',
        regimen: c.regimen_fiscal ?? c.regimen ?? '',
        uso: c.uso_cfdi ?? c.uso ?? '',
        contacto: c.contacto ?? '',
        whatsapp: c.celular ?? c.whatsapp ?? '',
        telefono: c.telefono ?? '',
        email: c.email ?? ''
      }));
      router.push('/');
    } catch {}
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[50vh] bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="text-center">
        <div className="text-xl font-bold text-slate-600 mb-4">Cargando clientes...</div>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto" />
      </div>
    </div>
  );

  if (error) return (
    <div className="flex items-center justify-center min-h-[50vh] bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="bg-red-50 border-2 border-red-200 rounded-xl p-8 max-w-md">
        <div className="text-xl font-bold text-red-600 mb-2">Error al cargar clientes</div>
        <div className="text-sm text-red-500">{error}</div>
        <button
          onClick={cargarClientes}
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
              👥 Clientes guardados
            </h2>
            <button
              onClick={() => { cargarClientes(); cargarTransacciones(); }}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2 rounded-lg transition-colors disabled:bg-gray-400"
            >
              🔄 Actualizar
            </button>
          </div>

          {clientes.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-xl text-slate-500 mb-4">No hay clientes registrados</p>
              <p className="text-sm text-slate-400">Los clientes se guardan al hacer la primera compra</p>
            </div>
          ) : (
            <>
              <p className="mb-4 text-sm text-slate-500">
                Haz clic en <strong>Usar en Compra</strong> para cargar los datos en la pantalla de compra.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-slate-700 text-white">
                    <tr>
                      <th className="px-4 py-3 text-left font-bold uppercase tracking-wider">Nombre</th>
                      <th className="px-4 py-3 text-left font-bold uppercase tracking-wider">RFC</th>
                      <th className="px-4 py-3 text-left font-bold uppercase tracking-wider">Contacto</th>
                      <th className="px-4 py-3 text-left font-bold uppercase tracking-wider">WhatsApp</th>
                      <th className="px-4 py-3 text-right font-bold uppercase tracking-wider">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {clientes.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 font-semibold text-slate-700">{c[clientesColumns.nombre] ?? c.nombre ?? '—'}</td>
                        <td className="px-4 py-3 text-slate-600">{c.rfc || '—'}</td>
                        <td className="px-4 py-3 text-slate-600">{c.contacto || '—'}</td>
                        <td className="px-4 py-3 text-slate-600">{c.celular ?? c.whatsapp ?? '—'}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => usarCliente(c)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-lg text-xs uppercase"
                          >
                            Usar en Compra
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Sección Transacciones */}
          <div className="mt-10 pt-8 border-t border-slate-200">
            <h3 className="text-xl font-black text-slate-700 uppercase tracking-tighter mb-4">
              📋 Últimas transacciones
            </h3>
            {transacciones.length === 0 ? (
              <p className="text-slate-500">No hay transacciones. Se mostrarán aquí después de hacer compras.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-slate-600 text-white">
                    <tr>
                      <th className="px-4 py-3 text-left font-bold uppercase">Folio</th>
                      <th className="px-4 py-3 text-left font-bold uppercase">Cliente</th>
                      <th className="px-4 py-3 text-right font-bold uppercase">Peso (kg)</th>
                      <th className="px-4 py-3 text-right font-bold uppercase">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {transacciones.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono font-semibold">F-2026-{String(t.id ?? '').padStart(5, '0')}</td>
                        <td className="px-4 py-3 text-slate-700">
                          {(t.clientes as any)?.razon_social ?? '—'}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold">{Number(t.total_peso ?? 0).toFixed(2)}</td>
                        <td className="px-4 py-3 text-right font-black text-indigo-600">
                          ${Number(t.total_pagar ?? t.total_dinero ?? 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className="bg-slate-800 text-white py-6 mt-8">
        <div className="container mx-auto px-6 text-center space-y-2">
          <p className="text-sm font-semibold">Copyright 2026. Tecnología Inteligente para tu Negocio</p>
          <p className="text-sm">Contacto WhatsApp: <span className="font-bold text-emerald-400">7225468979</span></p>
        </div>
      </footer>
    </div>
  );
}
