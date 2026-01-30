-- REPARACIÓN COMPLETA DE AUTENTICACIÓN Y PERFILES
-- ============================================================
-- Ejecuta este script en el SQL Editor de Supabase para arreglar el error "Database error creating new user"

-- 1. Limpiar triggers y funciones anteriores para evitar conflictos
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- 2. Asegurar que la tabla perfiles existe y tiene la estructura correcta
CREATE TABLE IF NOT EXISTS public.perfiles (
  id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  rol TEXT NOT NULL CHECK (rol IN ('admin', 'supervisor', 'bodega')) DEFAULT 'bodega',
  nombre TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Habilitar RLS (Seguridad a nivel de fila)
ALTER TABLE public.perfiles ENABLE ROW LEVEL SECURITY;

-- 4. Permisos explícitos (CRUCIAL PARA EVITAR ERRORES DE PERMISOS)
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON TABLE public.perfiles TO postgres, service_role;
GRANT SELECT ON TABLE public.perfiles TO anon, authenticated;
GRANT UPDATE ON TABLE public.perfiles TO authenticated;
-- Permitimos insert a service_role (que usa el trigger)
GRANT INSERT ON TABLE public.perfiles TO service_role;

-- 5. Crear la función del trigger corregida
-- IMPORTANTE: 'SECURITY DEFINER' hace que la función se ejecute con permisos de admin
-- 'SET search_path = public' evita problemas de rutas
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.perfiles (id, rol, nombre)
  VALUES (
    new.id, 
    'bodega', -- Rol por defecto
    COALESCE(new.raw_user_meta_data->>'nombre', 'Usuario Nuevo')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 6. Recrear el trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 7. Políticas de seguridad para la tabla perfiles
DROP POLICY IF EXISTS "Ver perfil propio" ON public.perfiles;
CREATE POLICY "Ver perfil propio" ON public.perfiles
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admin gestiona todo" ON public.perfiles;
CREATE POLICY "Admin gestiona todo" ON public.perfiles
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.perfiles WHERE id = auth.uid() AND rol = 'admin')
  );

-- 8. Corrección de Políticas en otras tablas (por si acaso fallaron antes)
-- Clientes
DROP POLICY IF EXISTS "Lectura clientes autenticados" ON clientes;
CREATE POLICY "Lectura clientes autenticados" ON clientes FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Escritura clientes" ON clientes;
CREATE POLICY "Escritura clientes" ON clientes FOR INSERT TO authenticated WITH CHECK (true);

-- Transacciones
DROP POLICY IF EXISTS "Lectura transacciones" ON transacciones;
CREATE POLICY "Lectura transacciones" ON transacciones FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Crear transacciones" ON transacciones;
CREATE POLICY "Crear transacciones" ON transacciones FOR INSERT TO authenticated WITH CHECK (true);

-- Detalles
DROP POLICY IF EXISTS "Lectura detalles" ON transaccion_detalles;
CREATE POLICY "Lectura detalles" ON transaccion_detalles FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Crear detalles" ON transaccion_detalles;
CREATE POLICY "Crear detalles" ON transaccion_detalles FOR INSERT TO authenticated WITH CHECK (true);
