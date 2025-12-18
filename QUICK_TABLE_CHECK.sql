-- ================================================================
-- VERIFICACIÓN RÁPIDA DE TABLAS
-- ================================================================
-- Ejecuta esto en Supabase SQL Editor y comparte el resultado
-- ================================================================

-- 1. Tablas relacionadas con FORECAST
SELECT
    'FORECAST TABLES' as tipo,
    table_name
FROM information_schema.tables
WHERE table_schema = 'm8_schema'
  AND (
    table_name ILIKE '%forecast%'
    OR table_name ILIKE '%error%'
    OR table_name ILIKE '%override%'
  )
ORDER BY table_name;

-- 2. Tablas relacionadas con DEMAND
SELECT
    'DEMAND TABLES' as tipo,
    table_name
FROM information_schema.tables
WHERE table_schema = 'm8_schema'
  AND table_name ILIKE '%demand%'
ORDER BY table_name;

-- 3. Tablas relacionadas con INVENTORY
SELECT
    'INVENTORY TABLES' as tipo,
    table_name
FROM information_schema.tables
WHERE table_schema = 'm8_schema'
  AND (
    table_name ILIKE '%inventory%'
    OR table_name ILIKE '%stock%'
  )
ORDER BY table_name;

-- 4. Conteo de filas en tablas candidates
SELECT
    'forecast_error_metrics' as tabla,
    CASE
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'm8_schema' AND table_name = 'forecast_error_metrics')
        THEN (SELECT COUNT(*)::text FROM m8_schema.forecast_error_metrics)
        ELSE 'NO EXISTE'
    END as filas
UNION ALL
SELECT
    'forecast_overrides',
    CASE
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'm8_schema' AND table_name = 'forecast_overrides')
        THEN (SELECT COUNT(*)::text FROM m8_schema.forecast_overrides)
        ELSE 'NO EXISTE'
    END
UNION ALL
SELECT
    'demand_history',
    CASE
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'm8_schema' AND table_name = 'demand_history')
        THEN (SELECT COUNT(*)::text FROM m8_schema.demand_history)
        ELSE 'NO EXISTE'
    END
UNION ALL
SELECT
    'current_inventory',
    CASE
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'm8_schema' AND table_name = 'current_inventory')
        THEN (SELECT COUNT(*)::text FROM m8_schema.current_inventory)
        ELSE 'NO EXISTE'
    END;

-- 5. Ver columnas de forecast_overrides (tabla sugerida por el error)
SELECT
    'COLUMNAS DE forecast_overrides' as info,
    column_name,
    data_type
FROM information_schema.columns
WHERE table_schema = 'm8_schema'
  AND table_name = 'forecast_overrides'
ORDER BY ordinal_position;

-- 6. Muestra de datos de forecast_overrides
SELECT * FROM m8_schema.forecast_overrides LIMIT 3;
