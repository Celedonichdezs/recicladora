-- ============================================================
-- CONFIGURACIÓN DE ROLES Y PERFILES
-- Ejecuta este script en Supabase -> SQL Editor
-- ============================================================

-- 1. Crear tabla de perfiles (si no existe)
-- Esta tabla extiende la información de auth.users
CREATE TABLE IF NOT EXISTS public.perfiles (
  id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  rol TEXT NOT NULL CHECK (rol IN ('admin', 'supervisor', 'bodega')) DEFAULT 'bodega',
  nombre TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Habilitar RLS
ALTER TABLE public.perfiles ENABLE ROW LEVEL SECURITY;

-- 3. Políticas de seguridad para perfiles
-- Los usuarios pueden ver su propio perfil
DROP POLICY IF EXISTS "Usuarios pueden ver su propio perfil" ON public.perfiles;
CREATE POLICY "Usuarios pueden ver su propio perfil" ON public.perfiles
  FOR SELECT USING (auth.uid() = id);

-- Solo admins pueden gestionar todos los perfiles (opcional, por si quieres un panel de admin)
-- CREATE POLICY "Admins gestionan todo" ON public.perfiles
--   FOR ALL USING (EXISTS (SELECT 1 FROM public.perfiles WHERE id = auth.uid() AND rol = 'admin'));

-- 4. Trigger para crear perfil automáticamente al registrar un usuario
-- Esto facilita que al crear un usuario en Auth, tenga un rol por defecto 'bodega'
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.perfiles (id, rol, nombre)
  VALUES (new.id, 'bodega', COALESCE(new.raw_user_meta_data->>'nombre', 'Usuario Nuevo'));
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Permiso necesario para que el trigger pueda escribir en perfiles
GRANT INSERT ON public.perfiles TO service_role;
GRANT INSERT ON public.perfiles TO postgres;

-- Trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ============================================================
-- 5. ACTUALIZAR POLÍTICAS DE OTRAS TABLAS (Seguridad Real)
-- ============================================================

-- Clientes: Todos (autenticados) pueden leer. Solo admin/supervisor pueden editar/borrar.
DROP POLICY IF EXISTS "clientes_all_anon" ON clientes; -- Borrar política insegura anterior
DROP POLICY IF EXISTS "Lectura clientes autenticados" ON clientes;
DROP POLICY IF EXISTS "Escritura clientes" ON clientes;
DROP POLICY IF EXISTS "Modificar clientes admin/super" ON clientes;

CREATE POLICY "Lectura clientes autenticados" ON clientes
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Escritura clientes" ON clientes
  FOR INSERT TO authenticated WITH CHECK (true); -- Permitimos crear a todos (bodega registra clientes)

CREATE POLICY "Modificar clientes admin/super" ON clientes
  FOR UPDATE TO authenticated 
  USING (EXISTS (SELECT 1 FROM public.perfiles WHERE id = auth.uid() AND rol IN ('admin', 'supervisor')));

-- Transacciones: Todos pueden crear. Solo admin puede borrar.
DROP POLICY IF EXISTS "transacciones_all_anon" ON transacciones;
DROP POLICY IF EXISTS "Lectura transacciones" ON transacciones;
DROP POLICY IF EXISTS "Crear transacciones" ON transacciones;

CREATE POLICY "Lectura transacciones" ON transacciones
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Crear transacciones" ON transacciones
  FOR INSERT TO authenticated WITH CHECK (true);

-- Transaccion Detalles
DROP POLICY IF EXISTS "transaccion_detalles_all_anon" ON transaccion_detalles;
DROP POLICY IF EXISTS "Lectura detalles" ON transaccion_detalles;
DROP POLICY IF EXISTS "Crear detalles" ON transaccion_detalles;

CREATE POLICY "Lectura detalles" ON transaccion_detalles
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Crear detalles" ON transaccion_detalles
  FOR INSERT TO authenticated WITH CHECK (true);

-- Materiales: Lectura todos. Solo admin modifica precios.
DROP POLICY IF EXISTS "materiales_all_anon" ON materiales;
DROP POLICY IF EXISTS "Lectura materiales" ON materiales;
DROP POLICY IF EXISTS "Admin gestiona materiales" ON materiales;

CREATE POLICY "Lectura materiales" ON materiales
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin gestiona materiales" ON materiales
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.perfiles WHERE id = auth.uid() AND rol = 'admin'));
