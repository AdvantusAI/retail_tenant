-- ================================================================
-- DIAGNÓSTICO COMPLETO DE ESQUEMA
-- ================================================================
-- Ejecuta este script en Supabase SQL Editor
-- Copia y pega TODO el resultado
-- ================================================================

-- 1. TODAS LAS TABLAS CON CONTEO DE FILAS
-- ================================================================
SELECT
    '=== TABLAS Y CONTEO DE FILAS ===' as info;

DO $$
DECLARE
    r RECORD;
    row_count INTEGER;
BEGIN
    FOR r IN
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'm8_schema'
        ORDER BY table_name
    LOOP
        EXECUTE format('SELECT COUNT(*) FROM m8_schema.%I', r.table_name) INTO row_count;
        RAISE NOTICE 'Tabla: % | Filas: %', r.table_name, row_count;
    END LOOP;
END $$;

-- 2. COLUMNAS DE TABLAS CLAVE PARA MÉTRICAS
-- ================================================================

-- Tablas relacionadas con FORECAST/DEMANDA
SELECT
    '=== COLUMNAS: FORECAST/DEMANDA ===' as info;

SELECT
    t.table_name,
    c.column_name,
    c.data_type,
    c.is_nullable
FROM information_schema.tables t
JOIN information_schema.columns c ON t.table_name = c.table_name AND t.table_schema = c.table_schema
WHERE t.table_schema = 'm8_schema'
  AND (
    t.table_name ILIKE '%forecast%'
    OR t.table_name ILIKE '%demand%'
    OR t.table_name ILIKE '%error%'
  )
ORDER BY t.table_name, c.ordinal_position;

-- Tablas relacionadas con INVENTARIO
SELECT
    '=== COLUMNAS: INVENTARIO ===' as info;

SELECT
    t.table_name,
    c.column_name,
    c.data_type,
    c.is_nullable
FROM information_schema.tables t
JOIN information_schema.columns c ON t.table_name = c.table_name AND t.table_schema = c.table_schema
WHERE t.table_schema = 'm8_schema'
  AND (
    t.table_name ILIKE '%inventory%'
    OR t.table_name ILIKE '%stock%'
    OR t.table_name ILIKE '%current_inv%'
  )
ORDER BY t.table_name, c.ordinal_position;

-- Tablas relacionadas con PRODUCTOS
SELECT
    '=== COLUMNAS: PRODUCTOS ===' as info;

SELECT
    t.table_name,
    c.column_name,
    c.data_type,
    c.is_nullable
FROM information_schema.tables t
JOIN information_schema.columns c ON t.table_name = c.table_name AND t.table_schema = c.table_schema
WHERE t.table_schema = 'm8_schema'
  AND (
    t.table_name ILIKE '%product%'
    OR t.table_name = 'products'
  )
ORDER BY t.table_name, c.ordinal_position;

-- Tablas relacionadas con CLIENTES
SELECT
    '=== COLUMNAS: CLIENTES ===' as info;

SELECT
    t.table_name,
    c.column_name,
    c.data_type,
    c.is_nullable
FROM information_schema.tables t
JOIN information_schema.columns c ON t.table_name = c.table_name AND t.table_schema = c.table_schema
WHERE t.table_schema = 'm8_schema'
  AND (
    t.table_name ILIKE '%customer%'
    OR t.table_name = 'customers'
  )
ORDER BY t.table_name, c.ordinal_position;

-- 3. MUESTRAS DE DATOS DE TABLAS PRINCIPALES
-- ================================================================

-- Muestra de tabla de forecast/demand (si existe)
SELECT
    '=== MUESTRA: FORECAST/DEMANDA ===' as info;

-- Intenta varias opciones comunes
DO $$
BEGIN
    -- Intenta forecast_error_metrics
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'm8_schema' AND table_name = 'forecast_error_metrics') THEN
        RAISE NOTICE 'Tabla encontrada: forecast_error_metrics';
        PERFORM * FROM m8_schema.forecast_error_metrics LIMIT 1;
    END IF;

    -- Intenta demand_history
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'm8_schema' AND table_name = 'demand_history') THEN
        RAISE NOTICE 'Tabla encontrada: demand_history';
        PERFORM * FROM m8_schema.demand_history LIMIT 1;
    END IF;

    -- Intenta demand_forecasts
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'm8_schema' AND table_name = 'demand_forecasts') THEN
        RAISE NOTICE 'Tabla encontrada: demand_forecasts';
        PERFORM * FROM m8_schema.demand_forecasts LIMIT 1;
    END IF;
END $$;

-- Muestra de inventario
SELECT
    '=== MUESTRA: INVENTARIO ===' as info;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'm8_schema' AND table_name = 'current_inventory') THEN
        RAISE NOTICE 'Tabla encontrada: current_inventory';
        PERFORM * FROM m8_schema.current_inventory LIMIT 1;
    END IF;
END $$;

-- 4. RESUMEN EJECUTIVO
-- ================================================================
SELECT
    '=== RESUMEN PARA AJUSTAR MÉTRICAS ===' as info;

SELECT
    'FORECAST_ACCURACY' as metrica,
    CASE
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'm8_schema' AND table_name = 'forecast_error_metrics')
        THEN 'forecast_error_metrics ✓'
        ELSE 'NO ENCONTRADA - buscar tabla similar'
    END as tabla_sugerida,
    CASE
        WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'm8_schema' AND table_name = 'forecast_error_metrics' AND column_name = 'error_percentage')
        THEN 'error_percentage ✓'
        ELSE 'Columna diferente'
    END as columna_error

UNION ALL

SELECT
    'INVENTORY_TURNOVER',
    CASE
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'm8_schema' AND table_name = 'current_inventory')
        THEN 'current_inventory ✓'
        ELSE 'NO ENCONTRADA'
    END,
    CASE
        WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'm8_schema' AND table_name = 'current_inventory' AND column_name = 'quantity_on_hand')
        THEN 'quantity_on_hand ✓'
        ELSE 'Columna diferente'
    END

UNION ALL

SELECT
    'TOTAL_DEMAND',
    CASE
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'm8_schema' AND table_name = 'demand_history')
        THEN 'demand_history ✓'
        ELSE 'NO ENCONTRADA'
    END,
    CASE
        WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'm8_schema' AND table_name = 'demand_history' AND column_name = 'demand_quantity')
        THEN 'demand_quantity ✓'
        ELSE 'Columna diferente'
    END

UNION ALL

SELECT
    'FILL_RATE',
    CASE
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'm8_schema' AND table_name = 'demand_history')
        THEN 'demand_history ✓'
        ELSE 'NO ENCONTRADA'
    END,
    CASE
        WHEN EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'm8_schema' AND table_name = 'demand_history' AND column_name = 'backorder_quantity')
        THEN 'backorder_quantity ✓'
        ELSE 'Columna diferente'
    END;

-- 5. QUERIES DE EJEMPLO PARA CADA MÉTRICA
-- ================================================================
-- Estas queries intentarán ejecutarse con tus tablas reales

SELECT
    '=== PROBAR QUERIES DE MÉTRICAS ===' as info;

-- Test 1: Forecast Accuracy
DO $$
DECLARE
    test_result NUMERIC;
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'm8_schema' AND table_name = 'forecast_error_metrics') THEN
        EXECUTE 'SELECT AVG(1 - ABS(COALESCE(error_percentage, 0))) * 100 FROM m8_schema.forecast_error_metrics LIMIT 1' INTO test_result;
        RAISE NOTICE 'FORECAST_ACCURACY query OK - Resultado: %', test_result;
    ELSE
        RAISE NOTICE 'FORECAST_ACCURACY - Tabla no encontrada';
    END IF;
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'FORECAST_ACCURACY query FAILED: %', SQLERRM;
END $$;

-- Test 2: Inventory Turnover
DO $$
DECLARE
    test_result NUMERIC;
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'm8_schema' AND table_name = 'current_inventory') THEN
        EXECUTE 'SELECT AVG(quantity_on_hand) FROM m8_schema.current_inventory LIMIT 1' INTO test_result;
        RAISE NOTICE 'INVENTORY_TURNOVER query OK - Resultado: %', test_result;
    ELSE
        RAISE NOTICE 'INVENTORY_TURNOVER - Tabla no encontrada';
    END IF;
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'INVENTORY_TURNOVER query FAILED: %', SQLERRM;
END $$;

-- Test 3: Total Demand
DO $$
DECLARE
    test_result NUMERIC;
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'm8_schema' AND table_name = 'demand_history') THEN
        EXECUTE 'SELECT SUM(demand_quantity) FROM m8_schema.demand_history LIMIT 1' INTO test_result;
        RAISE NOTICE 'TOTAL_DEMAND query OK - Resultado: %', test_result;
    ELSE
        RAISE NOTICE 'TOTAL_DEMAND - Tabla no encontrada';
    END IF;
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'TOTAL_DEMAND query FAILED: %', SQLERRM;
END $$;

-- ================================================================
-- FIN DEL DIAGNÓSTICO
-- ================================================================
-- COPIA TODO EL RESULTADO Y COMPÁRTELO
-- ================================================================
