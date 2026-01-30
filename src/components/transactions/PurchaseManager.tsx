"use client";
import React, { useState, useEffect, useRef } from 'react';
import { pdf } from '@react-pdf/renderer';
import { TransactionPDF } from './TransactionPDF';
import { registrarCompra, obtenerUltimoFolio, FOLIO_STORAGE_KEY } from '../../lib/actions';

const REGIMENES = [
  { c: "601", d: "General de Ley Personas Morales" },
  { c: "603", d: "Personas Morales con Fines no Lucrativos" },
  { c: "605", d: "Sueldos y Salarios e Ingresos Asimilados a Salarios" },
  { c: "606", d: "Arrendamiento" },
  { c: "607", d: "Enajenación o Adquisición de Bienes" },
  { c: "608", d: "Demás ingresos" },
  { c: "610", d: "Residentes en el Extranjero sin Establecimiento Permanente en México" },
  { c: "611", d: "Ingresos por Dividendos (socios y accionistas)" },
  { c: "612", d: "Personas Físicas con Actividades Empresariales y Profesionales" },
  { c: "614", d: "Ingresos por intereses" },
  { c: "615", d: "Régimen de los ingresos por obtención de premios" },
  { c: "616", d: "Sin obligaciones fiscales" },
  { c: "621", d: "Incorporación Fiscal" },
  { c: "625", d: "Actividades Empresariales con ingresos a través de Plataformas Tecnológicas" },
  { c: "626", d: "Régimen Simplificado de Confianza (RESICO)" }
];

const USOS = [
  { c: "G01", d: "Adquisición de mercancías" },
  { c: "G02", d: "Devoluciones, descuentos o bonificaciones" },
  { c: "G03", d: "Gastos en general" },
  { c: "I01", d: "Construcciones" },
  { c: "I02", d: "Mobiliario y equipo de oficina por inversiones" },
  { c: "I03", d: "Equipo de transporte" },
  { c: "I04", d: "Equipo de cómputo y accesorios" },
  { c: "I08", d: "Otra maquinaria y equipo" },
  { c: "D01", d: "Honorarios médicos, dentales y gastos hospitalarios" },
  { c: "S01", d: "Sin efectos fiscales" },
  { c: "CP01", d: "Pagos" }
];

const PRODUCTOS_LIST = [
  "Audio malo", "Automotriz", "Automotriz baja", "Back panel", "Batería de litio de herramienta", 
  "Batería de litio de laptop", "Celular con pila", "Celular teclado", "Celular touch", 
  "Cristal", "Disco CD DVD", "Flexor", "Intermedia", "Lógica 1a", "Lógica 2a", "Lógica de celular 3a",
  "Módem bueno", "Módem malo", "Procesador cerámico", "Procesador negro", "Procesador panza dorada", 
  "Procesador sin pines", "Procesador verde limpio con pin", "Procesador verde sucio", "Radiografía", 
  "RAM dorada", "RAM plateada", "Tarjeta 1a", "Tarjeta 2a", "Tarjeta 3a alta", "Tarjeta 3a baja", 
  "Tarjeta audio", "Tarjeta café", "Tarjeta CDROM", "Tarjeta de tablet", "Tarjeta disco duro", 
  "Tarjeta dorada", "Tarjeta laptop completa", "Tarjeta laptop sin 1 chip", "Tarjeta madre color chico", 
  "Tarjeta madre color socket grande", "Tarjeta madre verde chico", "Tarjeta madre verde socket grande", 
  "Tarjeta peine limpio", "Tarjeta peine sucio", "Tarjeta semi dorada", "Tarjeta servidor"
].sort();

export default function PurchaseManager() {
  const [mounted, setMounted] = useState(false);
  const [isPublico, setIsPublico] = useState(false);
  const [cart, setCart] = useState<any[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [precio, setPrecio] = useState<string>("10");
  const [peso, setPeso] = useState<string>("");
  const [folio, setFolio] = useState(1);
  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const [modalSearch, setModalSearch] = useState('');
  const [client, setClient] = useState({ 
    nombre: "", rfc: "", cp: "", regimen: "", uso: "", 
    contacto: "", whatsapp: "", telefono: "", email: "" 
  });

  const pesoRef = useRef<HTMLInputElement>(null);
  const modalSearchRef = useRef<HTMLInputElement>(null);

  const CLIENTE_STORAGE_KEY = 'acme-cliente-seleccionado';

  useEffect(() => { 
    setMounted(true);
    cargarFolio();
    try {
      const raw = typeof window !== 'undefined' ? sessionStorage.getItem(CLIENTE_STORAGE_KEY) : null;
      if (raw) {
        const c = JSON.parse(raw);
        setClient({
          nombre: c.nombre ?? '',
          rfc: c.rfc ?? '',
          cp: c.cp ?? '',
          regimen: c.regimen ?? '',
          uso: c.uso ?? '',
          contacto: c.contacto ?? '',
          whatsapp: c.whatsapp ?? '',
          telefono: c.telefono ?? '',
          email: c.email ?? ''
        });
        sessionStorage.removeItem(CLIENTE_STORAGE_KEY);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (isPublico) {
      setClient({
        nombre: "PUBLICO EN GENERAL", rfc: "XAXX010101000", cp: "50000",
        regimen: "616", uso: "S01", contacto: "GENERAL",
        whatsapp: "0000000000", telefono: "0000000000", email: "publico@general.com"
      });
    }
  }, [isPublico]);

  // Cargar último folio desde BD
  async function cargarFolio() {
    const ultimoFolio = await obtenerUltimoFolio();
    setFolio(ultimoFolio + 1);
  }

  // Filtrar productos en el modal
  const filteredProductsModal = PRODUCTOS_LIST.filter(p =>
    p.toLowerCase().includes(modalSearch.toLowerCase())
  );

  // Al abrir el modal, enfocar búsqueda
  useEffect(() => {
    if (showMaterialModal) {
      setModalSearch(searchTerm);
      setTimeout(() => modalSearchRef.current?.focus(), 50);
    }
  }, [showMaterialModal]);

  // Cerrar modal con tecla ESC (cualquier foco dentro del modal)
  useEffect(() => {
    if (!showMaterialModal) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setShowMaterialModal(false);
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [showMaterialModal]);

  if (!mounted) return null;

  const seleccionarMaterial = (product: string) => {
    setSelectedMaterial(product);
    setSearchTerm(product);
    setShowMaterialModal(false);
    setModalSearch('');
    setTimeout(() => pesoRef.current?.focus(), 50);
  };

  const agregarFila = () => {
    const pNum = parseFloat(peso);
    const prNum = parseFloat(precio);
    if (selectedMaterial && pNum > 0) {
      setCart([...cart, { nombre: selectedMaterial, peso: pNum, precioUnitario: prNum, subtotal: pNum * prNum }]);
      setPeso(""); 
      setSelectedMaterial("");
      setSearchTerm("");
      setShowMaterialModal(true);
    }
  };

  const totalPeso = cart.reduce((acc, item) => acc + item.peso, 0);
  const totalDinero = cart.reduce((acc, item) => acc + item.subtotal, 0);

  const manejarImpresion = async () => {
    if (cart.length === 0) return alert("El carrito está vacío");

    try {
      const result = await registrarCompra(client, cart, { peso: totalPeso, dinero: totalDinero });
      if (!result.success || !result.data?.id) throw new Error(result.error || 'No se obtuvo id de transacción');

      const idTrans = result.data.id;
      const folioStr = `F-2026-${String(idTrans).padStart(5, '0')}`;

      const doc = <TransactionPDF cart={cart} totals={{ peso: totalPeso, dinero: totalDinero }} folio={folioStr} client={client} />;
      const blob = await pdf(doc).toBlob();
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');

      setCart([]);
      setFolio(idTrans + 1);
      try { localStorage.setItem(FOLIO_STORAGE_KEY, String(idTrans)); } catch {}
      alert("Transacción guardada con éxito");
    } catch (e: any) {
      const msg = e?.message ?? e?.error ?? String(e);
      console.error(e);
      alert(msg?.includes('row-level security') || msg?.includes('RLS')
        ? `Error de permisos en Supabase: ${msg}\n\nEjecuta el archivo supabase-rls-fix.sql en Supabase → SQL Editor.`
        : `Error al guardar: ${msg}`);
    }
  };

  const labelStyle = "text-sm font-bold text-slate-600 uppercase mb-1 block";
  const inputStyle = "w-full border-2 border-slate-200 rounded p-2 bg-white text-sm font-bold focus:border-slate-400 outline-none";
  const colStyle = "border-b-4 border-slate-100 pb-4 mb-2";

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* SECCIÓN CLIENTE */}
      <section className="bg-white rounded-xl shadow-md border border-slate-200 p-8">
        <h2 className="text-2xl font-black text-slate-700 mb-6 border-b-2 pb-4 uppercase tracking-tighter">Registro de Cliente</h2>
        <div className="flex items-center gap-3 mb-8 bg-slate-50 p-4 rounded-lg border border-slate-200">
          <input type="checkbox" checked={isPublico} onChange={(e) => setIsPublico(e.target.checked)} className="w-5 h-5 accent-slate-600" />
          <label className="text-sm font-bold text-slate-600 uppercase">¿Es Público en General?</label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 text-slate-800">
          <div className={colStyle}><label className={labelStyle}>Nombre</label><input value={client.nombre} onChange={(e)=>setClient({...client, nombre: e.target.value.toUpperCase()})} className={inputStyle} /></div>
          <div className={colStyle}><label className={labelStyle}>Contacto</label><input value={client.contacto} onChange={(e)=>setClient({...client, contacto: e.target.value.toUpperCase()})} className={inputStyle} /></div>
          <div className={colStyle}><label className={labelStyle}>RFC</label><input value={client.rfc} onChange={(e)=>setClient({...client, rfc: e.target.value.toUpperCase()})} className={inputStyle} /></div>
          <div className={colStyle}><label className={labelStyle}>CP</label><input value={client.cp} onChange={(e)=>setClient({...client, cp: e.target.value})} className={inputStyle} /></div>
          <div className={colStyle}>
            <label className={labelStyle}>Régimen</label>
            <select value={client.regimen} onChange={(e)=>setClient({...client, regimen: e.target.value})} className={inputStyle}>
              <option value="">-- SELECCIONE --</option>
              {REGIMENES.map(r => <option key={r.c} value={r.c}>{r.c} - {r.d}</option>)}
            </select>
          </div>
          <div className={colStyle}>
            <label className={labelStyle}>Uso CFDI</label>
            <select value={client.uso} onChange={(e)=>setClient({...client, uso: e.target.value})} className={inputStyle}>
              <option value="">-- SELECCIONE --</option>
              {USOS.map(u => <option key={u.c} value={u.c}>{u.c} - {u.d}</option>)}
            </select>
          </div>
          <div className={colStyle}><label className={labelStyle}>WhatsApp</label><input value={client.whatsapp} onChange={(e)=>setClient({...client, whatsapp: e.target.value})} className={inputStyle} /></div>
          <div className={colStyle}><label className={labelStyle}>Teléfono</label><input value={client.telefono} onChange={(e)=>setClient({...client, telefono: e.target.value})} className={inputStyle} /></div>
        </div>
      </section>

      {/* SECCIÓN PESAJE CON BÚSQUEDA MEJORADA */}
      <section className="bg-white rounded-xl shadow-md border border-slate-200 p-8 space-y-6">
        <div className="flex justify-between items-center border-b pb-4">
          <h2 className="text-2xl font-black text-slate-700 uppercase tracking-tighter">Panel de Pesaje E-Waste</h2>
          <span className="font-bold text-slate-400">FOLIO: F-2026-{String(folio).padStart(5, '0')}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-slate-50 p-6 rounded-xl border border-slate-200">
          <div className="md:col-span-2">
            <label className={labelStyle}>Material</label>
            <button
              type="button"
              onClick={() => setShowMaterialModal(true)}
              className={`${inputStyle} border-indigo-200 focus:border-indigo-400 text-left flex items-center justify-between gap-2 min-h-[42px] hover:bg-slate-50 cursor-pointer`}
            >
              <span className={selectedMaterial ? 'font-bold text-slate-800' : 'text-slate-400'}>
                {selectedMaterial || 'Buscar y seleccionar material...'}
              </span>
              <span className="text-indigo-500 font-bold shrink-0">▼</span>
            </button>
          </div>
          <div>
            <label className={labelStyle}>P. Unitario ($)</label>
            <input type="number" value={precio} onChange={(e)=>setPrecio(e.target.value)} className={inputStyle} />
          </div>
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <label className={labelStyle}>Peso (KG)</label>
              <input ref={pesoRef} type="number" value={peso} onChange={(e)=>setPeso(e.target.value)} onKeyDown={(e)=>e.key==='Enter' && agregarFila()} className={`${inputStyle} border-indigo-200 focus:border-indigo-400`} />
            </div>
            <button onClick={agregarFila} className="bg-emerald-600 text-white font-bold px-4 rounded h-[42px] hover:bg-emerald-700 transition-colors whitespace-nowrap">AGREGAR</button>
          </div>
        </div>

        {cart.length > 0 && (
          <div className="border rounded-lg overflow-hidden shadow-inner">
            <table className="w-full text-sm">
              <thead className="bg-slate-700 text-white uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-3 text-left">Descripción</th>
                  <th className="px-4 py-3 text-center">Peso</th>
                  <th className="px-4 py-3 text-center">Precio</th>
                  <th className="px-4 py-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cart.map((item, idx) => (
                  <tr key={idx} className="bg-white">
                    <td className="px-4 py-3 font-bold text-slate-700">{item.nombre}</td>
                    <td className="px-4 py-3 text-center">{item.peso.toFixed(2)} kg</td>
                    <td className="px-4 py-3 text-center">${item.precioUnitario.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right font-black">${item.subtotal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="grid grid-cols-2 p-6 bg-slate-800 rounded-xl text-white">
          <p className="font-black text-xl">PESO TOTAL: {totalPeso.toFixed(2)} KG</p>
          <p className="font-black text-right text-indigo-300 text-xl">TOTAL: ${totalDinero.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</p>
        </div>

        <div className="flex flex-col gap-4">
          <button onClick={manejarImpresion} className="w-full bg-slate-700 hover:bg-slate-800 text-white font-black py-5 rounded-xl uppercase text-xl transition-all shadow-lg">
            Finalizar e Imprimir
          </button>
          <button onClick={() => {setCart([]); setPeso(""); setSelectedMaterial(""); setSearchTerm(""); setIsPublico(false);}} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-5 rounded-xl uppercase text-xl transition-all shadow-md">
            LIMPIAR PANTALLA
          </button>
        </div>
      </section>

      {/* Modal: Buscar y seleccionar material */}
      {showMaterialModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50"
          onClick={() => setShowMaterialModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div
            className="bg-white rounded-xl shadow-2xl border-2 border-indigo-200 w-full max-w-lg max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-slate-200 flex-shrink-0">
              <h3 id="modal-title" className="text-lg font-black text-slate-700 uppercase tracking-tighter mb-3">
                Seleccionar material
              </h3>
              <input
                ref={modalSearchRef}
                type="text"
                value={modalSearch}
                onChange={(e) => setModalSearch(e.target.value)}
                placeholder="Escribe para buscar... (ESC para cerrar)"
                className={`${inputStyle} border-indigo-200 focus:border-indigo-500`}
              />
            </div>
            <div className="overflow-y-auto flex-1 min-h-0 p-2">
              {filteredProductsModal.length === 0 ? (
                <p className="text-slate-500 text-center py-6 text-sm">Ningún material coincide con la búsqueda.</p>
              ) : (
                <ul className="space-y-0">
                  {filteredProductsModal.map((product) => (
                    <li key={product}>
                      <button
                        type="button"
                        onClick={() => seleccionarMaterial(product)}
                        className="w-full text-left px-4 py-3 rounded-lg font-bold text-sm text-slate-800 hover:bg-indigo-100 focus:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-400 border-b border-slate-100 last:border-b-0 transition-colors"
                      >
                        {product}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="p-4 border-t border-slate-200 flex-shrink-0 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowMaterialModal(false)}
                className="px-4 py-2 rounded-lg font-bold text-slate-600 bg-slate-100 hover:bg-slate-200"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
