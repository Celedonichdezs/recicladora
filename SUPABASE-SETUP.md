# Configuración en Supabase para Clientes y Transacciones

Sigue estos pasos en **Supabase** (Dashboard → SQL Editor) para que **Clientes** y **Stock/Transacciones** funcionen.

---

## 1. Comprobar que las tablas tengan estas columnas

### Tabla `clientes`
Debe tener al menos:
- `id` (primary key, auto) — **si no existe**, créala o añádela.
- `rfc`, `razon_social`, `contacto`, `calle`, `colonia`, `cp`, `telefono`, `celular`, `email`, `regimen_fiscal`, `uso_cfdi`, `es_publico_general`, `created_at` (opcional).

### Tabla `transacciones`
- `id` (primary key), `cliente_id`, `folio`, `total_peso`, `total_dinero` (y opcional `created_at`).

### Tabla `materiales`
- `id` (primary key), `nombre` (único).

### Tabla `transaccion_detalles`
- `id`, `transaccion_id`, `material_id`, `precio_unitario_aplicado`, `peso`, `subtotal`.

---

## 2. Script SQL completo (ejecutar en SQL Editor)

Copia y pega este script en Supabase → **SQL Editor** → **New query** → Run.

```sql
-- ========== 1. Tabla clientes (con id si no existe) ==========
-- Si ya tienes "clientes" pero sin columna id, descomenta y ejecuta solo esto:
-- ALTER TABLE clientes ADD COLUMN IF NOT EXISTS id BIGSERIAL PRIMARY KEY;

-- ========== 2. Tabla materiales ==========
CREATE TABLE IF NOT EXISTS materiales (
  id BIGSERIAL PRIMARY KEY,
  nombre TEXT NOT NULL UNIQUE
);

-- ========== 3. Tabla transacciones (si no existe) ==========
-- cliente_id debe ser FK a clientes(id) para que en Clientes se vea el nombre del cliente en cada transacción.
CREATE TABLE IF NOT EXISTS transacciones (
  id BIGSERIAL PRIMARY KEY,
  cliente_id BIGINT NOT NULL REFERENCES clientes(id) ON DELETE RESTRICT,
  folio TEXT NOT NULL,
  total_peso NUMERIC NOT NULL DEFAULT 0,
  total_dinero NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
-- Si transacciones ya existe sin FK, puedes añadirla:
-- ALTER TABLE transacciones ADD CONSTRAINT transacciones_cliente_id_fkey FOREIGN KEY (cliente_id) REFERENCES clientes(id);

-- ========== 4. Tabla transaccion_detalles (si no existe) ==========
CREATE TABLE IF NOT EXISTS transaccion_detalles (
  id BIGSERIAL PRIMARY KEY,
  transaccion_id BIGINT NOT NULL REFERENCES transacciones(id) ON DELETE CASCADE,
  material_id BIGINT NOT NULL REFERENCES materiales(id),
  precio_unitario_aplicado NUMERIC NOT NULL DEFAULT 0,
  peso NUMERIC NOT NULL DEFAULT 0,
  subtotal NUMERIC NOT NULL DEFAULT 0
);

-- ========== 5. RLS: permitir que la app (anon) lea y escriba ==========
-- Sin esto, la app no puede guardar ni leer clientes/transacciones.

ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE transacciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE transaccion_detalles ENABLE ROW LEVEL SECURITY;
ALTER TABLE materiales ENABLE ROW LEVEL SECURITY;

-- Políticas: permitir todo al rol anon (tu app usa la anon key)
DROP POLICY IF EXISTS "clientes_all_anon" ON clientes;
CREATE POLICY "clientes_all_anon" ON clientes FOR ALL TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "transacciones_all_anon" ON transacciones;
CREATE POLICY "transacciones_all_anon" ON transacciones FOR ALL TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "transaccion_detalles_all_anon" ON transaccion_detalles;
CREATE POLICY "transaccion_detalles_all_anon" ON transaccion_detalles FOR ALL TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "materiales_all_anon" ON materiales;
CREATE POLICY "materiales_all_anon" ON materiales FOR ALL TO anon USING (true) WITH CHECK (true);
```

Si la tabla `clientes` **ya existe** y no tiene `id`, antes de lo anterior ejecuta:

```sql
-- Solo si clientes no tiene columna id
ALTER TABLE clientes ADD COLUMN IF NOT EXISTS id BIGSERIAL PRIMARY KEY;
```

(Si Supabase no deja añadir `id` así porque ya hay datos, crea la columna como único y luego ponla como primary key según la documentación de tu versión.)

---

## 3. Qué hacer si sigue fallando

1. **Abrir la consola del navegador** (F12 → pestaña *Console*). Al hacer una compra o al abrir Clientes, ¿sale algún error en rojo? Copia el mensaje completo.
2. **Revisar la pestaña Network** (F12 → Network). Al cargar Clientes o al pulsar "Finalizar e Imprimir", busca la petición a `rest.supabase.co` que falle (en rojo) y dime:
   - Código de respuesta (ej. 400, 403, 500).
   - O copia/pega el mensaje de error que devuelve Supabase (en la respuesta de esa petición).
3. **Supabase → Table Editor**: confirma que en `clientes` existe la columna `id` y que en `transacciones` hay al menos una fila después de hacer una compra.
4. **Supabase → Authentication → Policies** (o Database → Policies): confirma que las tablas `clientes`, `transacciones`, `transaccion_detalles` y `materiales` tienen una política que permite `anon` (por ejemplo la que crea el script de arriba).

Con eso se puede afinar el siguiente paso (por ejemplo ajustar nombres de columnas o políticas).

---

## 4. Resumen: esquema que usa la app

| Tabla | Columnas que usa la app |
|-------|-------------------------|
| **clientes** | id, rfc, razon_social, contacto, calle, colonia, cp, telefono, celular, email, regimen_fiscal, uso_cfdi, es_publico_general, created_at |
| **transacciones** | id, folio (uuid), cliente_id, usuario_id (puede ser null), fecha, total_peso, total_pagar, estatus |
| **materiales** | id, nombre, precio_unitario, activo |
| **transaccion_detalles** | id, transaccion_id, material_id, precio_unitario_aplicado, peso, subtotal |

- El folio visible (F-2026-00001) se calcula con el `id` de la transacción; en BD `folio` es un UUID.
- Si `usuario_id` en transacciones es NOT NULL, en Supabase pon un valor por defecto o haz la columna nullable.

Y en **todas** estas tablas: **RLS desactivado o política que permita a `anon`**, o la app no podrá leer ni guardar.
