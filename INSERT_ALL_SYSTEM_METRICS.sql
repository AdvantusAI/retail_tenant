-- ================================================================
-- INSERTAR TODAS LAS 5 MÉTRICAS COMO MÉTRICAS DEL SISTEMA
-- ================================================================

-- 1. Forecast Value
INSERT INTO m8_schema.custom_metrics (
    user_id,
    metric_name,
    metric_description,
    metric_definition,
    category,
    is_public,
    is_system_metric
) VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Forecast Value',
    'Valor promedio del forecast',
    '{
        "table_name": "forecast_snapshots",
        "select_clause": "product_id, location_node_id, time_bucket, AVG(COALESCE(forecast_value, 0)) as value",
        "group_by": "product_id, location_node_id, time_bucket",
        "time_column": "time_bucket",
        "type": "average",
        "format_type": "number",
        "format_decimals": 1,
        "dimensions": ["product", "location", "time"],
        "realtime": {
            "enabled": true,
            "subscribeTable": "forecast_snapshots",
            "refreshInterval": 60000
        }
    }'::jsonb,
    'Demand Planning',
    true,
    true
) ON CONFLICT DO NOTHING;

-- 2. Inventory Turnover
INSERT INTO m8_schema.custom_metrics (
    user_id,
    metric_name,
    metric_description,
    metric_definition,
    category,
    is_public,
    is_system_metric
) VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Inventory Turnover',
    'Rotación de inventario - veces que el inventario se vende en un período',
    '{
        "table_name": "current_inventory",
        "select_clause": "location_node_id, product_id, CASE WHEN AVG(quantity_on_hand) > 0 THEN SUM(demand_quantity) / NULLIF(AVG(quantity_on_hand), 0) ELSE 0 END as value",
        "group_by": "location_node_id, product_id",
        "type": "ratio",
        "format_type": "number",
        "format_decimals": 2,
        "dimensions": ["product", "location", "time"],
        "realtime": {
            "enabled": true,
            "subscribeTable": "current_inventory",
            "refreshInterval": 120000
        }
    }'::jsonb,
    'Inventory Management',
    true,
    true
) ON CONFLICT DO NOTHING;

-- 3. Total Forecast
INSERT INTO m8_schema.custom_metrics (
    user_id,
    metric_name,
    metric_description,
    metric_definition,
    category,
    is_public,
    is_system_metric
) VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Total Forecast',
    'Suma total de forecast en unidades',
    '{
        "table_name": "forecast_snapshots",
        "select_clause": "product_id, location_node_id, time_bucket, SUM(COALESCE(forecast_value, 0)) as value",
        "group_by": "product_id, location_node_id, time_bucket",
        "time_column": "time_bucket",
        "type": "sum",
        "format_type": "number",
        "format_decimals": 0,
        "dimensions": ["product", "location", "time"],
        "realtime": {
            "enabled": true,
            "subscribeTable": "forecast_snapshots",
            "refreshInterval": 300000
        }
    }'::jsonb,
    'Demand Planning',
    true,
    true
) ON CONFLICT DO NOTHING;

-- 4. Fill Rate (Average Forecast)
INSERT INTO m8_schema.custom_metrics (
    user_id,
    metric_name,
    metric_description,
    metric_definition,
    category,
    is_public,
    is_system_metric
) VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Fill Rate',
    'Promedio de forecast por período',
    '{
        "table_name": "forecast_snapshots",
        "select_clause": "product_id, location_node_id, time_bucket, AVG(COALESCE(forecast_value, 0)) as value",
        "group_by": "product_id, location_node_id, time_bucket",
        "time_column": "time_bucket",
        "type": "average",
        "format_type": "number",
        "format_decimals": 1,
        "dimensions": ["product", "location", "time"],
        "realtime": {
            "enabled": true,
            "subscribeTable": "forecast_snapshots",
            "refreshInterval": 180000
        }
    }'::jsonb,
    'Demand Planning',
    true,
    true
) ON CONFLICT DO NOTHING;

-- 5. Safety Stock Coverage
INSERT INTO m8_schema.custom_metrics (
    user_id,
    metric_name,
    metric_description,
    metric_definition,
    category,
    is_public,
    is_system_metric
) VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Safety Stock Coverage',
    'Días de cobertura del stock de seguridad',
    '{
        "table_name": "current_inventory",
        "select_clause": "product_id, location_node_id, CASE WHEN AVG(demand_quantity) > 0 THEN (quantity_on_hand / NULLIF(AVG(demand_quantity), 0)) ELSE 0 END as value",
        "group_by": "product_id, location_node_id, quantity_on_hand",
        "type": "ratio",
        "format_type": "number",
        "format_decimals": 1,
        "dimensions": ["product", "location"],
        "realtime": {
            "enabled": true,
            "subscribeTable": "current_inventory",
            "refreshInterval": 300000
        }
    }'::jsonb,
    'Inventory Management',
    true,
    true
) ON CONFLICT DO NOTHING;

-- VERIFICAR
SELECT
    metric_name,
    category,
    is_system_metric
FROM m8_schema.custom_metrics
WHERE is_system_metric = true
ORDER BY category, metric_name;

-- Deberías ver 5 métricas
