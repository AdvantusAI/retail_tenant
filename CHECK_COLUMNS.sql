-- ================================================================
-- VERIFICAR COLUMNAS DE TUS TABLAS REALES
-- ================================================================
-- Ejecuta esto en Supabase y comparte TODO el resultado
-- ================================================================

-- 1. Columnas de forecast_snapshot (tu tabla de demanda)
SELECT
    '=== FORECAST_SNAPSHOT ===' as info,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'm8_schema'
  AND table_name = 'forecast_snapshot'
ORDER BY ordinal_position;

-- 2. Columnas de forecast_overrides (tabla de forecast)
SELECT
    '=== FORECAST_OVERRIDES ===' as info,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'm8_schema'
  AND table_name = 'forecast_overrides'
ORDER BY ordinal_position;

-- 3. Columnas de current_inventory (si existe)
SELECT
    '=== CURRENT_INVENTORY ===' as info,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'm8_schema'
  AND table_name = 'current_inventory'
ORDER BY ordinal_position;

-- 4. Columnas de products
SELECT
    '=== PRODUCTS ===' as info,
    column_name,
    data_type
FROM information_schema.columns
WHERE table_schema = 'm8_schema'
  AND table_name = 'products'
ORDER BY ordinal_position;

-- 5. Muestra de datos de forecast_snapshot
SELECT
    '=== MUESTRA forecast_snapshot ===' as info;

SELECT *
FROM m8_schema.forecast_snapshot
LIMIT 3;

-- 6. Conteo de filas
SELECT
    'forecast_snapshot' as tabla,
    COUNT(*)::text as filas
FROM m8_schema.forecast_snapshot
UNION ALL
SELECT
    'forecast_overrides',
    COUNT(*)::text
FROM m8_schema.forecast_overrides
UNION ALL
SELECT
    'current_inventory',
    CASE
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'm8_schema' AND table_name = 'current_inventory')
        THEN (SELECT COUNT(*)::text FROM m8_schema.current_inventory)
        ELSE 'NO EXISTE'
    END
UNION ALL
SELECT
    'products',
    COUNT(*)::text
FROM m8_schema.products;
