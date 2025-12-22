-- ================================================================
-- VERIFICAR TABLA DE USUARIOS
-- ================================================================

-- 1. Ver todas las tablas con "user" en el nombre
SELECT table_name, table_schema
FROM information_schema.tables
WHERE (table_name ILIKE '%user%' OR table_name ILIKE '%profile%')
  AND table_schema IN ('m8_schema', 'public', 'auth')
ORDER BY table_schema, table_name;

-- 2. Ver estructura de ab_user (si existe)
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'm8_schema'
  AND table_name = 'ab_user'
ORDER BY ordinal_position;

-- 3. Ver muestra de ab_user
SELECT id, first_name, last_name, email, username
FROM m8_schema.ab_user
LIMIT 3;

-- 4. Contar usuarios
SELECT
    'ab_user' as tabla,
    COUNT(*) as usuarios
FROM m8_schema.ab_user;
