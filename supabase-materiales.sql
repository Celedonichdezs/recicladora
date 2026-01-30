-- Ejecuta esto en Supabase (SQL Editor) si no tienes la tabla materiales.
-- transaccion_detalles.material_id debe apuntar a materiales.id.

CREATE TABLE IF NOT EXISTS materiales (
  id BIGSERIAL PRIMARY KEY,
  nombre TEXT NOT NULL UNIQUE
);

-- Opcional: si transaccion_detalles ya existe pero sin FK, añade la relación:
-- ALTER TABLE transaccion_detalles
--   ADD CONSTRAINT transaccion_detalles_material_id_fkey
--   FOREIGN KEY (material_id) REFERENCES materiales(id);
