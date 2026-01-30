-- ============================================================
-- SOLUCIÓN: "violates foreign key constraint transacciones_usuario_id_fkey"
-- transacciones.usuario_id apunta a otra tabla. La app usa el UUID
-- 00000000-0000-0000-0000-000000000001 como usuario "Sistema".
-- Ejecuta en Supabase → SQL Editor → New query → Run
-- ============================================================

-- Si la FK apunta a "perfiles" (y perfiles tiene columna id uuid):
INSERT INTO perfiles (id, nombre)
VALUES ('00000000-0000-0000-0000-000000000001'::uuid, 'Sistema')
ON CONFLICT (id) DO NOTHING;

-- Si perfiles tiene otras columnas obligatorias, añádelas. Ejemplo si tiene "name" en vez de "nombre":
-- INSERT INTO perfiles (id, name) VALUES ('00000000-0000-0000-0000-000000000001'::uuid, 'Sistema') ON CONFLICT (id) DO NOTHING;

-- Si da error (ej. "column nombre does not exist"): en Table Editor revisa
-- las columnas de perfiles y cambia el INSERT para usar solo id o las columnas que existan.

-- Si la FK apunta a auth.users: crea un usuario en Authentication → Users
-- y usa ese id en el código, o haz usuario_id nullable en transacciones.

-- RLS en perfiles (para que anon pueda leer si hace falta):
DROP POLICY IF EXISTS "perfiles_select_anon" ON perfiles;
CREATE POLICY "perfiles_select_anon" ON perfiles FOR SELECT TO anon USING (true);
