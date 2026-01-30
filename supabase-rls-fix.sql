-- ============================================================
-- SOLUCIÓN: "new row violates row-level security policy for table clientes"
-- Ejecuta este archivo en Supabase → SQL Editor → New query → Run
-- ============================================================

-- Permite que la app (clave anon) inserte y lea en estas tablas.
-- Sin estas políticas, RLS bloquea los INSERT/SELECT.

-- clientes
DROP POLICY IF EXISTS "clientes_all_anon" ON clientes;
CREATE POLICY "clientes_all_anon" ON clientes FOR ALL TO anon USING (true) WITH CHECK (true);

-- transacciones
DROP POLICY IF EXISTS "transacciones_all_anon" ON transacciones;
CREATE POLICY "transacciones_all_anon" ON transacciones FOR ALL TO anon USING (true) WITH CHECK (true);

-- transaccion_detalles
DROP POLICY IF EXISTS "transaccion_detalles_all_anon" ON transaccion_detalles;
CREATE POLICY "transaccion_detalles_all_anon" ON transaccion_detalles FOR ALL TO anon USING (true) WITH CHECK (true);

-- materiales
DROP POLICY IF EXISTS "materiales_all_anon" ON materiales;
CREATE POLICY "materiales_all_anon" ON materiales FOR ALL TO anon USING (true) WITH CHECK (true);

-- ============================================================
-- OPCIONAL: Si transacciones.usuario_id tiene FK a perfiles (o usuarios)
-- y la app usa el UUID "00000000-0000-0000-0000-000000000001" como "Sistema",
-- crea ese registro (ajusta tabla/columnas según tu esquema):
-- INSERT INTO perfiles (id, nombre) VALUES ('00000000-0000-0000-0000-000000000001'::uuid, 'Sistema')
--   ON CONFLICT (id) DO NOTHING;
-- ============================================================
