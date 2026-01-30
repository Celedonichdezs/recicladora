/**
 * Esquema real de Supabase (según tablas del proyecto).
 *
 * clientes: id, rfc, razon_social, contacto, calle, colonia, cp, telefono, celular, email, regimen_fiscal, uso_cfdi, es_publico_general, created_at
 * transacciones: id, folio (uuid), cliente_id, usuario_id, fecha, total_peso, total_pagar, estatus
 * materiales: id, nombre, precio_unitario, activo
 * transaccion_detalles: id, transaccion_id, material_id, precio_unitario_aplicado, peso, subtotal
 */

export const clientesColumns = {
  nombre: 'razon_social' as const,
  rfc: 'rfc',
  contacto: 'contacto',
  calle: 'calle',
  colonia: 'colonia',
  cp: 'cp',
  telefono: 'telefono',
  celular: 'celular' as const,
  email: 'email',
  regimen: 'regimen_fiscal' as const,
  uso: 'uso_cfdi' as const,
  es_publico_general: 'es_publico_general' as const,
};

export const transaccionesColumns = {
  folio: 'folio' as const,
  cliente_id: 'cliente_id',
  usuario_id: 'usuario_id',
  fecha: 'fecha',
  total_peso: 'total_peso',
  total_dinero: 'total_pagar' as const,
  estatus: 'estatus',
};

export const transaccionDetallesColumns = {
  transaccion_id: 'transaccion_id',
  material_id: 'material_id' as const,
  precio_unitario: 'precio_unitario_aplicado' as const,
  peso: 'peso',
  subtotal: 'subtotal',
};

export const materialesTable = 'materiales' as const;
export const materialesColumns = {
  id: 'id',
  nombre: 'nombre' as const,
  precio_unitario: 'precio_unitario',
  activo: 'activo',
};
