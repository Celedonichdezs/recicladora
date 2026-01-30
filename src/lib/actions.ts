import { supabase } from './supabase';
import { clientesColumns, transaccionesColumns, transaccionDetallesColumns, materialesTable, materialesColumns } from './schema';

export const FOLIO_STORAGE_KEY = 'acme-recycling-ultimo-folio';

// ID de usuario del sistema (DEBE EXISTIR EN TU BASE DE DATOS)
// Si usas auth.users, crea un usuario y pega su UUID aquí.
// Si usas una tabla 'perfiles', asegúrate de que exista un registro con este ID.
const SYSTEM_USER_ID = '69eaab43-6c30-4855-b51b-ded9f3c8ea91';

export async function obtenerUltimoFolio(): Promise<number> {
  try {
    const { data, error } = await supabase
      .from('transacciones')
      .select('id')
      .order('id', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error('Error obteniendo último folio:', error);
      return getFolioFallback();
    }

    const lastId = data?.id != null ? Number(data.id) : 0;
    if (lastId > 0 && typeof window !== 'undefined') {
      try { localStorage.setItem(FOLIO_STORAGE_KEY, String(lastId)); } catch {}
    }
    return lastId;
  } catch (err) {
    console.error('Error obteniendo último folio:', err);
    return getFolioFallback();
  }
}

function getFolioFallback(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const stored = localStorage.getItem(FOLIO_STORAGE_KEY);
    return stored ? Math.max(0, parseInt(stored, 10)) : 0;
  } catch {
    return 0;
  }
}

async function getOrCreateMaterialId(nombreMaterial: string): Promise<number | null> {
  const colNombre = materialesColumns.nombre;
  const { data: existente } = await supabase
    .from(materialesTable)
    .select('id')
    .eq(colNombre, nombreMaterial)
    .maybeSingle();
  if (existente?.id) return existente.id;
  const { data: nuevo, error } = await supabase
    .from(materialesTable)
    .insert([{
      [colNombre]: nombreMaterial,
      [materialesColumns.precio_unitario]: 0,
      [materialesColumns.activo]: true,
    }])
    .select('id')
    .single();
  if (error || !nuevo?.id) {
    console.error('Error getOrCreateMaterialId:', error);
    return null;
  }
  return nuevo.id;
}

export async function registrarCompra(cliente: any, carrito: any[], totales: any) {
  try {
    // 1. Insertar/obtener cliente
    const { data: dbC } = await supabase
      .from('clientes')
      .select('id')
      .eq('rfc', cliente.rfc)
      .maybeSingle();
    
    let clienteId = dbC?.id;
    
    if (!clienteId) {
      const payload = {
        rfc: cliente.rfc,
        [clientesColumns.nombre]: cliente.nombre,
        contacto: cliente.contacto,
        calle: '',
        colonia: '',
        cp: cliente.cp,
        telefono: cliente.telefono,
        [clientesColumns.celular]: cliente.whatsapp || cliente.telefono,
        email: cliente.email,
        [clientesColumns.regimen]: cliente.regimen,
        [clientesColumns.uso]: cliente.uso,
        [clientesColumns.es_publico_general]: cliente.nombre?.toUpperCase().includes('PUBLICO') ?? false,
      };
      const { data: nuevo, error: eC } = await supabase
        .from('clientes')
        .insert([payload])
        .select('id')
        .single();
      if (eC) throw eC;
      clienteId = nuevo.id;
    }

    // 2. Crear transacción (folio = UUID en BD; el folio visible F-2026-00001 se basa en id)
    
    // Obtener usuario actual o usar el de sistema por defecto
    const { data: { user } } = await supabase.auth.getUser();
    const usuarioId = user?.id || SYSTEM_USER_ID;

    const colTotal = transaccionesColumns.total_dinero;
    const { data: trans, error: eT } = await supabase
      .from('transacciones')
      .insert([{
        cliente_id: clienteId,
        [transaccionesColumns.usuario_id]: usuarioId,
        [transaccionesColumns.folio]: crypto.randomUUID(),
        [transaccionesColumns.fecha]: new Date().toISOString(),
        total_peso: Number(totales.peso),
        [colTotal]: Number(totales.dinero),
        [transaccionesColumns.estatus]: 'completada',
      }])
      .select()
      .single();

    if (eT) throw eT;

    // 3. Insertar detalles de transacción (material_id desde tabla materiales)
    const detallesPayloads: { transaccion_id: number; material_id: number; precio_unitario_aplicado: number; peso: number; subtotal: number }[] = [];
    for (const item of carrito) {
      const materialId = await getOrCreateMaterialId(item.nombre.trim());
      if (materialId) {
        detallesPayloads.push({
          transaccion_id: trans.id,
          material_id: materialId,
          precio_unitario_aplicado: Number(item.precioUnitario),
          peso: Number(item.peso),
          subtotal: Number(item.subtotal),
        });
      }
    }
    if (detallesPayloads.length > 0) {
      const { error: eD } = await supabase
        .from('transaccion_detalles')
        .insert(detallesPayloads);
      if (eD) throw eD;
    }

    // 4. Actualizar inventario (si la tabla existe con columnas material, stock_actual)
    const invMaterialCol = 'material';
    const invStockCol = 'stock_actual';
    for (const item of carrito) {
      const materialNombre = item.nombre.trim();
      const { data: inv } = await supabase
        .from('inventario')
        .select(`${invMaterialCol}, ${invStockCol}`)
        .eq(invMaterialCol, materialNombre)
        .maybeSingle();

      if (inv) {
        const nuevoStock = Number(inv[invStockCol]) + Number(item.peso);
        const { error: eU } = await supabase
          .from('inventario')
          .update({
            [invStockCol]: nuevoStock,
            ultima_actualizacion: new Date().toISOString()
          })
          .eq(invMaterialCol, inv[invMaterialCol]);
        if (eU) console.error(`Error actualizando inventario ${materialNombre}:`, eU);
      } else {
        const { error: eI } = await supabase
          .from('inventario')
          .insert([{
            [invMaterialCol]: materialNombre,
            [invStockCol]: Number(item.peso),
            ultima_actualizacion: new Date().toISOString()
          }]);
        if (eI) console.error(`Error insertando inventario ${materialNombre}:`, eI);
      }
    }

    return { success: true, data: trans };
  } catch (error: any) {
    const msg = error?.message ?? error?.error_description ?? (typeof error === 'string' ? error : JSON.stringify(error));
    console.error("Error completo:", error);
    return { success: false, error: msg };
  }
}