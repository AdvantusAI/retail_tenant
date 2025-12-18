-- ================================================================
-- VERIFICAR ESTRUCTURA DE TABLAS DE USUARIOS Y ROLES
-- ================================================================

-- 1. Ver si existe ab_user
SELECT
    'ab_user' as tabla,
    CASE WHEN EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'm8_schema' AND table_name = 'ab_user'
    ) THEN 'EXISTE' ELSE 'NO EXISTE' END as estado;

-- 2. Si existe, mostrar su estructura
SELECT
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'm8_schema'
  AND table_name = 'ab_user'
ORDER BY ordinal_position;

-- 3. Ver tablas relacionadas con usuarios
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'm8_schema'
  AND (
    table_name ILIKE '%user%' OR
    table_name ILIKE '%role%'
  )
ORDER BY table_name;

-- 4. Ver estructura de ab_role (si existe)
SELECT
    column_name,
    data_type
FROM information_schema.columns
WHERE table_schema = 'm8_schema'
  AND table_name = 'ab_role'
ORDER BY ordinal_position;

-- 5. Ver estructura de ab_user_role (si existe)
SELECT
    column_name,
    data_type
FROM information_schema.columns
WHERE table_schema = 'm8_schema'
  AND table_name = 'ab_user_role'
ORDER BY ordinal_position;

-- 6. Ver muestra de roles
SELECT * FROM m8_schema.ab_role LIMIT 10;

-- 7. Ver relación user-role (si existe)
SELECT
    u.id as user_id,
    u.first_name,
    u.last_name,
    r.name as role_name
FROM m8_schema.ab_user u
LEFT JOIN m8_schema.ab_user_role ur ON u.id = ur.user_id
LEFT JOIN m8_schema.ab_role r ON ur.role_id = r.id
LIMIT 5;
