-- Migration: Create Semantic Layer Tables
-- Description: Tables for storing user dashboards and custom metrics
-- Author: M8 Platform
-- Date: 2025-12-15

-- =====================================================
-- 1. USER DASHBOARDS TABLE
-- =====================================================
-- Stores dashboard configurations for users
CREATE TABLE IF NOT EXISTS m8_schema.user_dashboards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    dashboard_name TEXT NOT NULL,
    dashboard_description TEXT,
    dashboard_config JSONB NOT NULL,
    is_public BOOLEAN DEFAULT false,
    is_favorite BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),

    CONSTRAINT user_dashboards_name_check CHECK (char_length(dashboard_name) >= 1)
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_dashboards_user_id
    ON m8_schema.user_dashboards(user_id);

CREATE INDEX IF NOT EXISTS idx_user_dashboards_created_at
    ON m8_schema.user_dashboards(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_user_dashboards_is_public
    ON m8_schema.user_dashboards(is_public)
    WHERE is_public = true;

-- Add trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION m8_schema.update_user_dashboards_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_user_dashboards_updated_at
    BEFORE UPDATE ON m8_schema.user_dashboards
    FOR EACH ROW
    EXECUTE FUNCTION m8_schema.update_user_dashboards_updated_at();

-- =====================================================
-- 2. CUSTOM METRICS TABLE
-- =====================================================
-- Stores user-defined custom metrics
CREATE TABLE IF NOT EXISTS m8_schema.custom_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    metric_name TEXT NOT NULL,
    metric_description TEXT,
    metric_definition JSONB NOT NULL,
    category TEXT,
    is_public BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),

    CONSTRAINT custom_metrics_name_check CHECK (char_length(metric_name) >= 1)
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_custom_metrics_user_id
    ON m8_schema.custom_metrics(user_id);

CREATE INDEX IF NOT EXISTS idx_custom_metrics_category
    ON m8_schema.custom_metrics(category);

CREATE INDEX IF NOT EXISTS idx_custom_metrics_is_public
    ON m8_schema.custom_metrics(is_public)
    WHERE is_public = true;

-- Add trigger for updated_at
CREATE TRIGGER trigger_custom_metrics_updated_at
    BEFORE UPDATE ON m8_schema.custom_metrics
    FOR EACH ROW
    EXECUTE FUNCTION m8_schema.update_user_dashboards_updated_at();

-- =====================================================
-- 3. DASHBOARD SHARING TABLE
-- =====================================================
-- Manages dashboard sharing between users
CREATE TABLE IF NOT EXISTS m8_schema.dashboard_shares (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dashboard_id UUID NOT NULL REFERENCES m8_schema.user_dashboards(id) ON DELETE CASCADE,
    shared_with_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    permission_level TEXT NOT NULL DEFAULT 'view',
    shared_by_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    shared_at TIMESTAMPTZ DEFAULT now(),

    CONSTRAINT dashboard_shares_permission_check CHECK (permission_level IN ('view', 'edit')),
    CONSTRAINT dashboard_shares_unique UNIQUE (dashboard_id, shared_with_user_id)
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_dashboard_shares_dashboard_id
    ON m8_schema.dashboard_shares(dashboard_id);

CREATE INDEX IF NOT EXISTS idx_dashboard_shares_shared_with_user
    ON m8_schema.dashboard_shares(shared_with_user_id);

-- =====================================================
-- 4. DASHBOARD TEMPLATES TABLE
-- =====================================================
-- Pre-built dashboard templates
CREATE TABLE IF NOT EXISTS m8_schema.dashboard_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_name TEXT NOT NULL,
    template_description TEXT,
    template_config JSONB NOT NULL,
    category TEXT,
    thumbnail_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),

    CONSTRAINT dashboard_templates_name_unique UNIQUE (template_name)
);

-- Add index
CREATE INDEX IF NOT EXISTS idx_dashboard_templates_category
    ON m8_schema.dashboard_templates(category);

-- =====================================================
-- 5. HELPER FUNCTION: Execute Semantic Query
-- =====================================================
-- Function to execute dynamic SQL queries for semantic layer
-- Note: This is a privileged function and should be used carefully
CREATE OR REPLACE FUNCTION m8_schema.execute_semantic_query(query_sql TEXT)
RETURNS TABLE(result JSONB)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Basic SQL injection protection
    -- In production, you should implement more robust validation
    IF query_sql ILIKE '%DROP%' OR
       query_sql ILIKE '%DELETE%' OR
       query_sql ILIKE '%UPDATE%' OR
       query_sql ILIKE '%INSERT%' OR
       query_sql ILIKE '%TRUNCATE%' THEN
        RAISE EXCEPTION 'Query contains forbidden operations';
    END IF;

    -- Execute the query and return results as JSONB
    RETURN QUERY EXECUTE format('
        SELECT row_to_json(t)::jsonb FROM (%s) t
    ', query_sql);
END;
$$;

-- =====================================================
-- 6. INSERT DEFAULT DASHBOARD TEMPLATES
-- =====================================================
-- Template 1: Forecast Accuracy Dashboard
INSERT INTO m8_schema.dashboard_templates (template_name, template_description, template_config, category)
VALUES (
    'Forecast Accuracy Overview',
    'Monitor forecast accuracy across products and customers',
    '{
        "name": "Forecast Accuracy Overview",
        "layout": "grid",
        "widgets": [
            {
                "id": "widget-1",
                "title": "Forecast Accuracy Trend",
                "metricId": "forecast_accuracy",
                "chartType": "line",
                "dimensions": ["time"],
                "chartConfig": {
                    "showGrid": true,
                    "showLegend": true,
                    "height": 300
                },
                "gridPosition": {"x": 0, "y": 0, "w": 6, "h": 4}
            },
            {
                "id": "widget-2",
                "title": "Current Accuracy",
                "metricId": "forecast_accuracy",
                "chartType": "kpi",
                "gridPosition": {"x": 6, "y": 0, "w": 3, "h": 4}
            },
            {
                "id": "widget-3",
                "title": "Accuracy by Product",
                "metricId": "forecast_accuracy",
                "chartType": "bar",
                "dimensions": ["product"],
                "gridPosition": {"x": 9, "y": 0, "w": 3, "h": 4}
            }
        ]
    }'::jsonb,
    'Demand Planning'
) ON CONFLICT (template_name) DO NOTHING;

-- Template 2: Inventory Health Dashboard
INSERT INTO m8_schema.dashboard_templates (template_name, template_description, template_config, category)
VALUES (
    'Inventory Health Dashboard',
    'Monitor inventory levels and turnover rates',
    '{
        "name": "Inventory Health Dashboard",
        "layout": "grid",
        "widgets": [
            {
                "id": "widget-1",
                "title": "Inventory Turnover",
                "metricId": "inventory_turnover",
                "chartType": "kpi",
                "gridPosition": {"x": 0, "y": 0, "w": 3, "h": 3}
            },
            {
                "id": "widget-2",
                "title": "Safety Stock Coverage",
                "metricId": "safety_stock_coverage",
                "chartType": "kpi",
                "gridPosition": {"x": 3, "y": 0, "w": 3, "h": 3}
            },
            {
                "id": "widget-3",
                "title": "Turnover by Location",
                "metricId": "inventory_turnover",
                "chartType": "bar",
                "dimensions": ["location"],
                "gridPosition": {"x": 6, "y": 0, "w": 6, "h": 4}
            }
        ]
    }'::jsonb,
    'Inventory Management'
) ON CONFLICT (template_name) DO NOTHING;

-- Template 3: Demand Overview
INSERT INTO m8_schema.dashboard_templates (template_name, template_description, template_config, category)
VALUES (
    'Demand Overview',
    'Track total demand and fill rates',
    '{
        "name": "Demand Overview",
        "layout": "grid",
        "widgets": [
            {
                "id": "widget-1",
                "title": "Total Demand Trend",
                "metricId": "total_demand",
                "chartType": "area",
                "dimensions": ["time"],
                "gridPosition": {"x": 0, "y": 0, "w": 8, "h": 4}
            },
            {
                "id": "widget-2",
                "title": "Current Fill Rate",
                "metricId": "fill_rate",
                "chartType": "kpi",
                "gridPosition": {"x": 8, "y": 0, "w": 4, "h": 4}
            }
        ]
    }'::jsonb,
    'Demand Planning'
) ON CONFLICT (template_name) DO NOTHING;

-- =====================================================
-- 7. ROW LEVEL SECURITY POLICIES
-- =====================================================
-- Enable RLS
ALTER TABLE m8_schema.user_dashboards ENABLE ROW LEVEL SECURITY;
ALTER TABLE m8_schema.custom_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE m8_schema.dashboard_shares ENABLE ROW LEVEL SECURITY;

-- User can view their own dashboards
CREATE POLICY "Users can view own dashboards"
    ON m8_schema.user_dashboards
    FOR SELECT
    USING (auth.uid() = user_id);

-- User can view public dashboards
CREATE POLICY "Users can view public dashboards"
    ON m8_schema.user_dashboards
    FOR SELECT
    USING (is_public = true);

-- User can view shared dashboards
CREATE POLICY "Users can view shared dashboards"
    ON m8_schema.user_dashboards
    FOR SELECT
    USING (
        id IN (
            SELECT dashboard_id
            FROM m8_schema.dashboard_shares
            WHERE shared_with_user_id = auth.uid()
        )
    );

-- User can insert their own dashboards
CREATE POLICY "Users can insert own dashboards"
    ON m8_schema.user_dashboards
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- User can update their own dashboards
CREATE POLICY "Users can update own dashboards"
    ON m8_schema.user_dashboards
    FOR UPDATE
    USING (auth.uid() = user_id);

-- User can delete their own dashboards
CREATE POLICY "Users can delete own dashboards"
    ON m8_schema.user_dashboards
    FOR DELETE
    USING (auth.uid() = user_id);

-- Similar policies for custom_metrics
CREATE POLICY "Users can view own custom metrics"
    ON m8_schema.custom_metrics
    FOR SELECT
    USING (auth.uid() = user_id OR is_public = true);

CREATE POLICY "Users can insert own custom metrics"
    ON m8_schema.custom_metrics
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own custom metrics"
    ON m8_schema.custom_metrics
    FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own custom metrics"
    ON m8_schema.custom_metrics
    FOR DELETE
    USING (auth.uid() = user_id);

-- Dashboard shares policies
CREATE POLICY "Users can view shares for their dashboards"
    ON m8_schema.dashboard_shares
    FOR SELECT
    USING (
        shared_by_user_id = auth.uid() OR
        shared_with_user_id = auth.uid()
    );

-- =====================================================
-- 8. GRANT PERMISSIONS
-- =====================================================
-- Grant access to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON m8_schema.user_dashboards TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON m8_schema.custom_metrics TO authenticated;
GRANT SELECT ON m8_schema.dashboard_templates TO authenticated;
GRANT SELECT ON m8_schema.dashboard_shares TO authenticated;

-- Grant execute on function
GRANT EXECUTE ON FUNCTION m8_schema.execute_semantic_query(TEXT) TO authenticated;

-- =====================================================
-- MIGRATION COMPLETE
-- =====================================================
-- Tables created:
--   - user_dashboards
--   - custom_metrics
--   - dashboard_shares
--   - dashboard_templates
--
-- Features:
--   - User dashboard storage
--   - Custom metric definitions
--   - Dashboard sharing
--   - Pre-built templates
--   - Row Level Security
--   - Dynamic query execution
