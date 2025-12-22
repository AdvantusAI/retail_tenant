-- ================================================================
-- SETUP COMPLETO DEL SISTEMA - EJECUTAR TODO EN ORDEN
-- ================================================================
-- Copia y pega TODO este script en Supabase SQL Editor
-- ================================================================

-- =====================================================
-- PASO 1: TABLAS BASE (si no existen)
-- =====================================================
-- Ejecutar: 20251215120000_create_semantic_layer_tables.sql
-- (Ya debería estar ejecutada)

-- =====================================================
-- PASO 2: DIMENSIONES PERSONALIZADAS
-- =====================================================

-- Crear tabla custom_dimensions
CREATE TABLE IF NOT EXISTS m8_schema.custom_dimensions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    dimension_name TEXT NOT NULL,
    dimension_description TEXT,
    dimension_definition JSONB NOT NULL,
    is_public BOOLEAN DEFAULT false,
    is_system_dimension BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_custom_dimensions_user_id ON m8_schema.custom_dimensions(user_id);
CREATE INDEX IF NOT EXISTS idx_custom_dimensions_is_system ON m8_schema.custom_dimensions(is_system_dimension) WHERE is_system_dimension = true;

-- Enable RLS
ALTER TABLE m8_schema.custom_dimensions ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para dimensiones
DROP POLICY IF EXISTS "Users can view own dimensions" ON m8_schema.custom_dimensions;
CREATE POLICY "Users can view own dimensions" ON m8_schema.custom_dimensions FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view public dimensions" ON m8_schema.custom_dimensions;
CREATE POLICY "Users can view public dimensions" ON m8_schema.custom_dimensions FOR SELECT USING (is_public = true OR is_system_dimension = true);

DROP POLICY IF EXISTS "Users can insert own dimensions" ON m8_schema.custom_dimensions;
CREATE POLICY "Users can insert own dimensions" ON m8_schema.custom_dimensions FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own dimensions" ON m8_schema.custom_dimensions;
CREATE POLICY "Users can update own dimensions" ON m8_schema.custom_dimensions FOR UPDATE USING (auth.uid() = user_id OR is_system_dimension = true);

DROP POLICY IF EXISTS "Users can delete own dimensions" ON m8_schema.custom_dimensions;
CREATE POLICY "Users can delete own dimensions" ON m8_schema.custom_dimensions FOR DELETE USING (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON m8_schema.custom_dimensions TO authenticated;

-- =====================================================
-- PASO 3: MÉTRICAS DEL SISTEMA
-- =====================================================

-- Agregar campo is_system_metric si no existe
ALTER TABLE m8_schema.custom_metrics ADD COLUMN IF NOT EXISTS is_system_metric BOOLEAN DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_custom_metrics_is_system ON m8_schema.custom_metrics(is_system_metric) WHERE is_system_metric = true;

-- Políticas RLS para métricas del sistema
DROP POLICY IF EXISTS "Everyone can view system metrics" ON m8_schema.custom_metrics;
CREATE POLICY "Everyone can view system metrics" ON m8_schema.custom_metrics FOR SELECT USING (is_system_metric = true AND is_public = true);

DROP POLICY IF EXISTS "Authenticated can update system metrics" ON m8_schema.custom_metrics;
CREATE POLICY "Authenticated can update system metrics" ON m8_schema.custom_metrics FOR UPDATE USING (is_system_metric = true);

DROP POLICY IF EXISTS "Authenticated can create system metrics" ON m8_schema.custom_metrics;
CREATE POLICY "Authenticated can create system metrics" ON m8_schema.custom_metrics FOR INSERT WITH CHECK (true);

-- =====================================================
-- PASO 4: SHARING (dashboard_shares)
-- =====================================================

-- Políticas para compartir
DROP POLICY IF EXISTS "Users can share their own dashboards" ON m8_schema.dashboard_shares;
CREATE POLICY "Users can share their own dashboards" ON m8_schema.dashboard_shares
FOR INSERT WITH CHECK (
    shared_by_user_id = auth.uid() AND
    EXISTS (SELECT 1 FROM m8_schema.user_dashboards WHERE id = dashboard_id AND user_id = auth.uid())
);

DROP POLICY IF EXISTS "Users can update their shares" ON m8_schema.dashboard_shares;
CREATE POLICY "Users can update their shares" ON m8_schema.dashboard_shares FOR UPDATE USING (shared_by_user_id = auth.uid());

DROP POLICY IF EXISTS "Users can delete their shares" ON m8_schema.dashboard_shares;
CREATE POLICY "Users can delete their shares" ON m8_schema.dashboard_shares FOR DELETE USING (shared_by_user_id = auth.uid());

-- =====================================================
-- PASO 5: INSERTAR MÉTRICAS DEL SISTEMA (5)
-- =====================================================

-- Limpiar métricas del sistema existentes (opcional)
DELETE FROM m8_schema.custom_metrics WHERE is_system_metric = true;

-- 1. Forecast Value
INSERT INTO m8_schema.custom_metrics (user_id, metric_name, metric_description, metric_definition, category, is_public, is_system_metric)
VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Forecast Value',
    'Valor promedio del forecast',
    '{"table_name": "forecast_snapshots", "select_clause": "product_id, location_node_id, time_bucket, AVG(COALESCE(forecast_value, 0)) as value", "group_by": "product_id, location_node_id, time_bucket", "time_column": "time_bucket", "type": "average", "format_type": "number", "format_decimals": 1, "dimensions": ["product", "location", "time"], "realtime": {"enabled": true, "subscribeTable": "forecast_snapshots", "refreshInterval": 60000}}'::jsonb,
    'Demand Planning', true, true
);

-- 2. Total Forecast
INSERT INTO m8_schema.custom_metrics (user_id, metric_name, metric_description, metric_definition, category, is_public, is_system_metric)
VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Total Forecast',
    'Suma total de forecast en unidades',
    '{"table_name": "forecast_snapshots", "select_clause": "product_id, location_node_id, time_bucket, SUM(COALESCE(forecast_value, 0)) as value", "group_by": "product_id, location_node_id, time_bucket", "time_column": "time_bucket", "type": "sum", "format_type": "number", "format_decimals": 0, "dimensions": ["product", "location", "time"], "realtime": {"enabled": true, "subscribeTable": "forecast_snapshots", "refreshInterval": 300000}}'::jsonb,
    'Demand Planning', true, true
);

-- 3. Inventory Turnover
INSERT INTO m8_schema.custom_metrics (user_id, metric_name, metric_description, metric_definition, category, is_public, is_system_metric)
VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Inventory Turnover',
    'Rotación de inventario',
    '{"table_name": "current_inventory", "select_clause": "location_node_id, product_id, CASE WHEN AVG(quantity_on_hand) > 0 THEN SUM(demand_quantity) / NULLIF(AVG(quantity_on_hand), 0) ELSE 0 END as value", "group_by": "location_node_id, product_id", "type": "ratio", "format_type": "number", "format_decimals": 2, "dimensions": ["product", "location"], "realtime": {"enabled": true, "subscribeTable": "current_inventory", "refreshInterval": 120000}}'::jsonb,
    'Inventory Management', true, true
);

-- 4. Fill Rate
INSERT INTO m8_schema.custom_metrics (user_id, metric_name, metric_description, metric_definition, category, is_public, is_system_metric)
VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Fill Rate',
    'Promedio de forecast por período',
    '{"table_name": "forecast_snapshots", "select_clause": "product_id, location_node_id, time_bucket, AVG(COALESCE(forecast_value, 0)) as value", "group_by": "product_id, location_node_id, time_bucket", "time_column": "time_bucket", "type": "average", "format_type": "number", "format_decimals": 1, "dimensions": ["product", "location", "time"], "realtime": {"enabled": true, "subscribeTable": "forecast_snapshots", "refreshInterval": 180000}}'::jsonb,
    'Demand Planning', true, true
);

-- 5. Safety Stock Coverage
INSERT INTO m8_schema.custom_metrics (user_id, metric_name, metric_description, metric_definition, category, is_public, is_system_metric)
VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Safety Stock Coverage',
    'Días de cobertura del stock de seguridad',
    '{"table_name": "current_inventory", "select_clause": "product_id, location_node_id, CASE WHEN AVG(demand_quantity) > 0 THEN (quantity_on_hand / NULLIF(AVG(demand_quantity), 0)) ELSE 0 END as value", "group_by": "product_id, location_node_id, quantity_on_hand", "type": "ratio", "format_type": "number", "format_decimals": 1, "dimensions": ["product", "location"], "realtime": {"enabled": true, "subscribeTable": "current_inventory", "refreshInterval": 300000}}'::jsonb,
    'Inventory Management', true, true
);

-- =====================================================
-- PASO 6: INSERTAR DIMENSIONES DEL SISTEMA (4)
-- =====================================================

-- Limpiar dimensiones del sistema existentes (opcional)
DELETE FROM m8_schema.custom_dimensions WHERE is_system_dimension = true;

-- 1. Product
INSERT INTO m8_schema.custom_dimensions (user_id, dimension_name, dimension_description, dimension_definition, is_public, is_system_dimension)
VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Product',
    'Dimensión de productos',
    '{"table": "products", "id_column": "product_id", "display_column": "product_name", "type": "standard", "attributes": [{"id": "product_name", "name": "Nombre", "type": "string"}, {"id": "category", "name": "Categoría", "type": "string"}]}'::jsonb,
    true, true
);

-- 2. Location
INSERT INTO m8_schema.custom_dimensions (user_id, dimension_name, dimension_description, dimension_definition, is_public, is_system_dimension)
VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Location',
    'Dimensión de ubicaciones (warehouses)',
    '{"table": "v_warehouse_node", "id_column": "location_id", "display_column": "description", "type": "standard", "use_custom_query": true}'::jsonb,
    true, true
);

-- 3. Customer
INSERT INTO m8_schema.custom_dimensions (user_id, dimension_name, dimension_description, dimension_definition, is_public, is_system_dimension)
VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Customer',
    'Dimensión de clientes',
    '{"table": "customers", "id_column": "customer_id", "display_column": "customer_name", "type": "standard"}'::jsonb,
    true, true
);

-- 4. Time
INSERT INTO m8_schema.custom_dimensions (user_id, dimension_name, dimension_description, dimension_definition, is_public, is_system_dimension)
VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Time',
    'Dimensión temporal',
    '{"type": "temporal", "granularities": [{"id": "day", "name": "Día"}, {"id": "week", "name": "Semana"}, {"id": "month", "name": "Mes"}]}'::jsonb,
    true, true
);

-- =====================================================
-- VERIFICACIÓN FINAL
-- =====================================================

-- 1. Métricas del Sistema
SELECT '=== MÉTRICAS DEL SISTEMA ===' as info;
SELECT metric_name, category, is_system_metric FROM m8_schema.custom_metrics WHERE is_system_metric = true;

-- 2. Dimensiones del Sistema
SELECT '=== DIMENSIONES DEL SISTEMA ===' as info;
SELECT dimension_name, is_system_dimension FROM m8_schema.custom_dimensions WHERE is_system_dimension = true;

-- 3. Templates
SELECT '=== TEMPLATES ===' as info;
SELECT template_name, category FROM m8_schema.dashboard_templates;

-- 4. Políticas RLS
SELECT '=== POLÍTICAS RLS ===' as info;
SELECT tablename, policyname FROM pg_policies WHERE schemaname = 'm8_schema' ORDER BY tablename, policyname;

-- =====================================================
-- RESULTADO ESPERADO:
-- =====================================================
-- Métricas del Sistema: 5 (Forecast Value, Total Forecast, etc.)
-- Dimensiones del Sistema: 4 (Product, Location, Customer, Time)
-- Templates: 3 (Forecast Accuracy, Inventory Health, Demand Overview)
-- Políticas: 20+ políticas RLS activas
-- =====================================================

SELECT '=== SETUP COMPLETO ===' as status;
