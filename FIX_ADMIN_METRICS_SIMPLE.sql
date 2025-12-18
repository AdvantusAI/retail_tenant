-- ================================================================
-- VERSIÓN SIMPLIFICADA - Admin Metrics
-- ================================================================
-- Sin dependencias de ab_user
-- ================================================================

-- 1. ADD FIELD
ALTER TABLE m8_schema.custom_metrics
ADD COLUMN IF NOT EXISTS is_system_metric BOOLEAN DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_custom_metrics_is_system
    ON m8_schema.custom_metrics(is_system_metric)
    WHERE is_system_metric = true;

-- 2. INSERT SYSTEM METRICS
-- (Usa el primer usuario como owner - cámbialo si es necesario)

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

-- 3. RLS POLICIES (SIMPLIFICADAS)

-- Everyone can view system metrics
DROP POLICY IF EXISTS  "Everyone can view system metrics"
    ON m8_schema.custom_metrics
    FOR SELECT
    USING (is_system_metric = true AND is_public = true);

-- Allow authenticated users to update system metrics
-- (Control de admin se hace en frontend con useUserRole)
DROP POLICY IF EXISTS  "Authenticated can update system metrics"
    ON m8_schema.custom_metrics
    FOR UPDATE
    USING (is_system_metric = true);

-- Allow authenticated to create system metrics
DROP POLICY IF EXISTS  "Authenticated can create system metrics"
    ON m8_schema.custom_metrics
    FOR INSERT
    WITH CHECK (true);

-- Allow delete of system metrics
DROP POLICY IF EXISTS  "Authenticated can delete system metrics"
    ON m8_schema.custom_metrics
    FOR DELETE
    USING (is_system_metric = true OR user_id = auth.uid());

-- 4. VERIFICATION
SELECT
    metric_name,
    category,
    is_system_metric,
    is_public
FROM m8_schema.custom_metrics
WHERE is_system_metric = true;
