-- Migration: Add System Metrics for Admins
-- Description: Allow admins to edit predefined metrics
-- Date: 2025-12-16

-- =====================================================
-- 1. ADD FIELDS TO CUSTOM_METRICS
-- =====================================================

-- Add is_system_metric field
ALTER TABLE m8_schema.custom_metrics
ADD COLUMN IF NOT EXISTS is_system_metric BOOLEAN DEFAULT false;

-- Add index
CREATE INDEX IF NOT EXISTS idx_custom_metrics_is_system
    ON m8_schema.custom_metrics(is_system_metric)
    WHERE is_system_metric = true;

-- =====================================================
-- 2. INSERT PREDEFINED METRICS AS SYSTEM METRICS
-- =====================================================

-- Metric 1: Forecast Value (was forecast_accuracy)
INSERT INTO m8_schema.custom_metrics (
    user_id,
    metric_name,
    metric_description,
    metric_definition,
    category,
    is_public,
    is_system_metric
)
SELECT
    (SELECT id FROM auth.users LIMIT 1), -- First admin user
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
WHERE NOT EXISTS (
    SELECT 1 FROM m8_schema.custom_metrics
    WHERE metric_name = 'Forecast Value'
    AND is_system_metric = true
);

-- Metric 2: Total Forecast
INSERT INTO m8_schema.custom_metrics (
    user_id,
    metric_name,
    metric_description,
    metric_definition,
    category,
    is_public,
    is_system_metric
)
SELECT
    (SELECT id FROM auth.users LIMIT 1),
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
WHERE NOT EXISTS (
    SELECT 1 FROM m8_schema.custom_metrics
    WHERE metric_name = 'Total Forecast'
    AND is_system_metric = true
);

-- =====================================================
-- 3. RLS POLICIES FOR SYSTEM METRICS
-- =====================================================

-- Everyone can view system metrics
DROP POLICY IF EXISTS  "Everyone can view system metrics"
    ON m8_schema.custom_metrics
    FOR SELECT
    USING (is_system_metric = true AND is_public = true);

-- Only admins can update system metrics
DROP POLICY IF EXISTS  "Admins can update system metrics"
    ON m8_schema.custom_metrics
    FOR UPDATE
    USING (
        is_system_metric = true AND
        EXISTS (
            SELECT 1 FROM m8_schema.ab_user u
            JOIN m8_schema.ab_user_role ur ON u.id = ur.user_id
            JOIN m8_schema.ab_role r ON ur.role_id = r.id
            WHERE u.id::text = auth.uid()::text
            AND r.name = 'Admin'
        )
    );

-- Only admins can create system metrics
DROP POLICY IF EXISTS  "Admins can create system metrics"
    ON m8_schema.custom_metrics
    FOR INSERT
    WITH CHECK (
        is_system_metric = false OR
        EXISTS (
            SELECT 1 FROM m8_schema.ab_user u
            JOIN m8_schema.ab_user_role ur ON u.id = ur.user_id
            JOIN m8_schema.ab_role r ON ur.role_id = r.id
            WHERE u.id::text = auth.uid()::text
            AND r.name = 'Admin'
        )
    );

-- Only admins can delete system metrics
DROP POLICY IF EXISTS  "Admins can delete system metrics"
    ON m8_schema.custom_metrics
    FOR DELETE
    USING (
        (is_system_metric = false AND user_id = auth.uid()) OR
        (is_system_metric = true AND
         EXISTS (
            SELECT 1 FROM m8_schema.ab_user u
            JOIN m8_schema.ab_user_role ur ON u.id = ur.user_id
            JOIN m8_schema.ab_role r ON ur.role_id = r.id
            WHERE u.id::text = auth.uid()::text
            AND r.name = 'Admin'
         ))
    );

-- =====================================================
-- VERIFICATION
-- =====================================================

-- Ver métricas del sistema
SELECT
    metric_name,
    category,
    is_system_metric,
    is_public
FROM m8_schema.custom_metrics
WHERE is_system_metric = true;

-- Ver políticas de custom_metrics
SELECT
    policyname,
    cmd as operation
FROM pg_policies
WHERE schemaname = 'm8_schema'
  AND tablename = 'custom_metrics'
ORDER BY cmd, policyname;
