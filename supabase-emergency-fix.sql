-- SOLUCIÓN DE EMERGENCIA PARA ERROR "DATABASE ERROR CREATING USER"
-- =================================================================
-- Este script hace que el trigger sea "a prueba de fallos".
-- Si falla la creación del perfil, NO impedirá que se cree el usuario.
-- Además, registra el error en los logs de Postgres (que puedes ver en Database -> Postgres Logs).

-- 1. Eliminar el trigger problemático temporalmente
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- 2. Asegurar permisos (siendo muy permisivos para descartar problemas)
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON TABLE public.perfiles TO postgres, service_role;

-- 3. Crear la función con MANEJO DE ERRORES (Try/Catch)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  BEGIN
    -- Intentar crear el perfil
    INSERT INTO public.perfiles (id, rol, nombre)
    VALUES (
      new.id, 
      'bodega', 
      COALESCE(new.raw_user_meta_data->>'nombre', 'Usuario Nuevo')
    );
  EXCEPTION WHEN OTHERS THEN
    -- Si falla, NO detener la creación del usuario. Solo advertir.
    RAISE WARNING 'Error al crear perfil para el usuario %: %', new.id, SQLERRM;
  END;
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 4. Recrear el trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
