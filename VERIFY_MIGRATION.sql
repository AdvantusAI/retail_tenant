-- ================================================================
-- SCRIPT DE VERIFICACIÓN - Semantic Layer
-- ================================================================
-- Ejecuta este script en Supabase SQL Editor para verificar
-- que la migración se aplicó correctamente
-- ================================================================

-- 1. Verificar que las tablas existen
-- ================================================================
SELECT
    'user_dashboards' as tabla,
    CASE WHEN EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'm8_schema'
        AND table_name = 'user_dashboards'
    ) THEN '✅ EXISTE' ELSE '❌ NO EXISTE' END as estado
UNION ALL
SELECT
    'custom_metrics',
    CASE WHEN EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'm8_schema'
        AND table_name = 'custom_metrics'
    ) THEN '✅ EXISTE' ELSE '❌ NO EXISTE' END
UNION ALL
SELECT
    'dashboard_shares',
    CASE WHEN EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'm8_schema'
        AND table_name = 'dashboard_shares'
    ) THEN '✅ EXISTE' ELSE '❌ NO EXISTE' END
UNION ALL
SELECT
    'dashboard_templates',
    CASE WHEN EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'm8_schema'
        AND table_name = 'dashboard_templates'
    ) THEN '✅ EXISTE' ELSE '❌ NO EXISTE' END;

-- 2. Verificar templates insertados
-- ================================================================
SELECT
    '--- TEMPLATES DISPONIBLES ---' as info,
    '' as template_name,
    '' as category;

SELECT
    'Template' as info,
    template_name,
    category
FROM m8_schema.dashboard_templates
WHERE is_active = true
ORDER BY category, template_name;

-- 3. Contar registros
-- ================================================================
SELECT
    'Total de templates' as descripcion,
    COUNT(*)::text as cantidad
FROM m8_schema.dashboard_templates;

-- 4. Ver detalle de templates (JSON)
-- ================================================================
SELECT
    id,
    template_name,
    template_description,
    category,
    is_active,
    template_config::text as config_preview
FROM m8_schema.dashboard_templates
ORDER BY category;

-- ================================================================
-- RESULTADO ESPERADO:
-- ================================================================
-- Deberías ver:
-- ✅ 4 tablas con estado "✅ EXISTE"
-- ✅ 3 templates:
--    - Forecast Accuracy Overview (Demand Planning)
--    - Inventory Health Dashboard (Inventory Management)
--    - Demand Overview (Demand Planning)
-- ✅ Total de templates: 3
-- ================================================================
