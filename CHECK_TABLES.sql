-- ================================================================
-- VERIFICAR TABLAS EN M8_SCHEMA
-- ================================================================

-- 1. Verificar si existe el esquema m8_schema
SELECT schema_name
FROM information_schema.schemata
WHERE schema_name = 'm8_schema';

-- 2. Verificar si existe la tabla user_preferences
SELECT table_schema, table_name
FROM information_schema.tables
WHERE table_schema = 'm8_schema'
  AND table_name = 'user_preferences';

-- 3. Listar todas las tablas en m8_schema
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'm8_schema'
ORDER BY table_name;

-- 4. Verificar las políticas RLS de user_preferences (si existe)
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'm8_schema'
  AND tablename = 'user_preferences';

-- 5. Verificar permisos de la tabla (si existe)
SELECT grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'm8_schema'
  AND table_name = 'user_preferences';
