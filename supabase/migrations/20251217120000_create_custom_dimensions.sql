-- Migration: Custom Dimensions
-- Description: Allow users to create custom dimensions
-- Date: 2025-12-17

-- =====================================================
-- 1. CREATE CUSTOM_DIMENSIONS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS m8_schema.custom_dimensions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    dimension_name TEXT NOT NULL,
    dimension_description TEXT,
    dimension_definition JSONB NOT NULL,
    is_public BOOLEAN DEFAULT false,
    is_system_dimension BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),

    CONSTRAINT custom_dimensions_name_check CHECK (char_length(dimension_name) >= 1)
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_custom_dimensions_user_id
    ON m8_schema.custom_dimensions(user_id);

CREATE INDEX IF NOT EXISTS idx_custom_dimensions_is_public
    ON m8_schema.custom_dimensions(is_public)
    WHERE is_public = true;

CREATE INDEX IF NOT EXISTS idx_custom_dimensions_is_system
    ON m8_schema.custom_dimensions(is_system_dimension)
    WHERE is_system_dimension = true;

-- Add trigger for updated_at
CREATE TRIGGER trigger_custom_dimensions_updated_at
    BEFORE UPDATE ON m8_schema.custom_dimensions
    FOR EACH ROW
    EXECUTE FUNCTION m8_schema.update_user_dashboards_updated_at();

-- =====================================================
-- 2. INSERT SYSTEM DIMENSIONS
-- =====================================================

-- Product Dimension
INSERT INTO m8_schema.custom_dimensions (
    user_id,
    dimension_name,
    dimension_description,
    dimension_definition,
    is_public,
    is_system_dimension
) VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Product',
    'Dimensión de productos del catálogo',
    '{
        "table": "products",
        "id_column": "product_id",
        "display_column": "product_name",
        "attributes": [
            {"id": "product_name", "name": "Nombre", "type": "string"},
            {"id": "category", "name": "Categoría", "type": "string"},
            {"id": "brand", "name": "Marca", "type": "string"}
        ],
        "type": "standard"
    }'::jsonb,
    true,
    true
) ON CONFLICT DO NOTHING;

-- Location Dimension (using warehouse view)
INSERT INTO m8_schema.custom_dimensions (
    user_id,
    dimension_name,
    dimension_description,
    dimension_definition,
    is_public,
    is_system_dimension
) VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Location',
    'Dimensión de ubicaciones (warehouses)',
    '{
        "table": "v_warehouse_node",
        "id_column": "location_id",
        "display_column": "description",
        "attributes": [
            {"id": "location_code", "name": "Código", "type": "string"},
            {"id": "description", "name": "Descripción", "type": "string"}
        ],
        "type": "standard",
        "use_custom_query": true,
        "custom_query": "SELECT node.id as location_id, node.description, node.location_code, node.location_code || '' - '' || node.description as display_name FROM m8_schema.supply_network_nodes node JOIN m8_schema.supply_network_node_types type ON node.node_type_id = type.id WHERE type.type_code = ''Warehouse''"
    }'::jsonb,
    true,
    true
) ON CONFLICT DO NOTHING;

-- Customer Dimension
INSERT INTO m8_schema.custom_dimensions (
    user_id,
    dimension_name,
    dimension_description,
    dimension_definition,
    is_public,
    is_system_dimension
) VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Customer',
    'Dimensión de clientes',
    '{
        "table": "customers",
        "id_column": "customer_id",
        "display_column": "customer_name",
        "attributes": [
            {"id": "customer_name", "name": "Nombre", "type": "string"},
            {"id": "region", "name": "Región", "type": "string"}
        ],
        "type": "standard"
    }'::jsonb,
    true,
    true
) ON CONFLICT DO NOTHING;

-- Time Dimension
INSERT INTO m8_schema.custom_dimensions (
    user_id,
    dimension_name,
    dimension_description,
    dimension_definition,
    is_public,
    is_system_dimension
) VALUES (
    (SELECT id FROM auth.users ORDER BY created_at LIMIT 1),
    'Time',
    'Dimensión temporal',
    '{
        "table": "date_dimension",
        "id_column": "date",
        "display_column": "date",
        "type": "temporal",
        "granularities": [
            {"id": "day", "name": "Día"},
            {"id": "week", "name": "Semana"},
            {"id": "month", "name": "Mes"},
            {"id": "year", "name": "Año"}
        ]
    }'::jsonb,
    true,
    true
) ON CONFLICT DO NOTHING;

-- =====================================================
-- 3. RLS POLICIES
-- =====================================================

-- Enable RLS
ALTER TABLE m8_schema.custom_dimensions ENABLE ROW LEVEL SECURITY;

-- Users can view their own dimensions
CREATE POLICY "Users can view own dimensions"
    ON m8_schema.custom_dimensions
    FOR SELECT
    USING (auth.uid() = user_id);

-- Users can view public dimensions
CREATE POLICY "Users can view public dimensions"
    ON m8_schema.custom_dimensions
    FOR SELECT
    USING (is_public = true);

-- Users can view system dimensions
CREATE POLICY "Users can view system dimensions"
    ON m8_schema.custom_dimensions
    FOR SELECT
    USING (is_system_dimension = true);

-- Users can insert their own dimensions
CREATE POLICY "Users can insert own dimensions"
    ON m8_schema.custom_dimensions
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Users can update their own dimensions
CREATE POLICY "Users can update own dimensions"
    ON m8_schema.custom_dimensions
    FOR UPDATE
    USING (auth.uid() = user_id);

-- Users can delete their own dimensions
CREATE POLICY "Users can delete own dimensions"
    ON m8_schema.custom_dimensions
    FOR DELETE
    USING (auth.uid() = user_id);

-- Admins can update system dimensions (simplified - control in frontend)
CREATE POLICY "Admins can update system dimensions"
    ON m8_schema.custom_dimensions
    FOR UPDATE
    USING (is_system_dimension = true);

-- =====================================================
-- 4. GRANT PERMISSIONS
-- =====================================================

GRANT SELECT, INSERT, UPDATE, DELETE ON m8_schema.custom_dimensions TO authenticated;

-- =====================================================
-- VERIFICATION
-- =====================================================

-- Ver dimensiones del sistema
SELECT
    dimension_name,
    dimension_description,
    is_system_dimension
FROM m8_schema.custom_dimensions
WHERE is_system_dimension = true;

-- Deberías ver 4 dimensiones:
-- - Product
-- - Location
-- - Customer
-- - Time
