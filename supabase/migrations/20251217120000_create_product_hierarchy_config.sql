-- =====================================================
-- PRODUCT HIERARCHY CONFIGURATION TABLE
-- =====================================================
-- Migration: 20251217120000_create_product_hierarchy_config
-- Description: Creates centralized product hierarchy configuration
--              for dynamic filters across all dashboards
-- =====================================================

-- Create product hierarchy configuration table
CREATE TABLE IF NOT EXISTS m8_schema.product_hierarchy_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    config_name TEXT NOT NULL UNIQUE DEFAULT 'default',
    enabled_levels JSONB NOT NULL DEFAULT '["category", "subcategory", "class", "subclass", "product"]',
    level_metadata JSONB NOT NULL DEFAULT '{
        "category": {"label": "Categoría", "order": 1, "visible": true, "field": "category_name", "icon": "Folder"},
        "subcategory": {"label": "Subcategoría", "order": 2, "visible": true, "field": "subcategory_name", "icon": "FolderOpen"},
        "class": {"label": "Clase", "order": 3, "visible": true, "field": "class_name", "icon": "Layers"},
        "subclass": {"label": "Subclase", "order": 4, "visible": true, "field": "subclass_name", "icon": "Tag"},
        "product": {"label": "Producto", "order": 5, "visible": true, "field": "product_name", "icon": "Package"}
    }',
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    CONSTRAINT product_hierarchy_config_name_check CHECK (char_length(config_name) >= 1)
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_product_hierarchy_config_is_active
    ON m8_schema.product_hierarchy_config(is_active)
    WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_product_hierarchy_config_name
    ON m8_schema.product_hierarchy_config(config_name);

-- Add comments for documentation
COMMENT ON TABLE m8_schema.product_hierarchy_config IS
    'Centralized product hierarchy configuration for dynamic filters. Controls which levels are shown, their labels, order, and metadata.';

COMMENT ON COLUMN m8_schema.product_hierarchy_config.config_name IS
    'Unique name for this configuration (default: ''default'')';

COMMENT ON COLUMN m8_schema.product_hierarchy_config.enabled_levels IS
    'Array of enabled hierarchy levels in order: ["category", "subcategory", "class", "subclass", "product"]';

COMMENT ON COLUMN m8_schema.product_hierarchy_config.level_metadata IS
    'Metadata for each level including: label (display name), order (sort order), visible (show/hide), field (db column name), icon (UI icon name)';

COMMENT ON COLUMN m8_schema.product_hierarchy_config.is_active IS
    'Whether this configuration is active. Only one active config should exist at a time.';

-- Insert default configuration with all 5 levels enabled
INSERT INTO m8_schema.product_hierarchy_config (
    config_name,
    enabled_levels,
    level_metadata,
    description,
    is_active
) VALUES (
    'default',
    '["category", "subcategory", "class", "subclass", "product"]'::jsonb,
    '{
        "category": {
            "label": "Categoría",
            "order": 1,
            "visible": true,
            "field": "category_name",
            "icon": "Folder"
        },
        "subcategory": {
            "label": "Subcategoría",
            "order": 2,
            "visible": true,
            "field": "subcategory_name",
            "icon": "FolderOpen"
        },
        "class": {
            "label": "Clase",
            "order": 3,
            "visible": true,
            "field": "class_name",
            "icon": "Layers"
        },
        "subclass": {
            "label": "Subclase",
            "order": 4,
            "visible": true,
            "field": "subclass_name",
            "icon": "Tag"
        },
        "product": {
            "label": "Producto",
            "order": 5,
            "visible": true,
            "field": "product_name",
            "icon": "Package"
        }
    }'::jsonb,
    'Default product hierarchy configuration with all 5 levels enabled',
    true
) ON CONFLICT (config_name) DO NOTHING;

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on the table
ALTER TABLE m8_schema.product_hierarchy_config ENABLE ROW LEVEL SECURITY;

-- Policy: All authenticated users can view hierarchy config
CREATE POLICY "Authenticated users can view hierarchy config"
    ON m8_schema.product_hierarchy_config
    FOR SELECT
    USING (auth.role() = 'authenticated');

-- Policy: Only administrators can manage hierarchy config
-- Note: This assumes you have a user_roles table. If not, you may need to adjust this.
CREATE POLICY "Administrators can manage hierarchy config"
    ON m8_schema.product_hierarchy_config
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM m8_schema.user_roles
            WHERE user_id = auth.uid()
            AND role = 'administrator'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM m8_schema.user_roles
            WHERE user_id = auth.uid()
            AND role = 'administrator'
        )
    );

-- Grant necessary permissions
GRANT SELECT ON m8_schema.product_hierarchy_config TO authenticated;
GRANT ALL ON m8_schema.product_hierarchy_config TO authenticator;

-- =====================================================
-- HELPER FUNCTION
-- =====================================================

-- Function to get active hierarchy configuration
CREATE OR REPLACE FUNCTION m8_schema.get_active_hierarchy_config()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
    config_result JSONB;
BEGIN
    -- Fetch the active configuration
    SELECT jsonb_build_object(
        'enabled_levels', enabled_levels,
        'level_metadata', level_metadata
    )
    INTO config_result
    FROM m8_schema.product_hierarchy_config
    WHERE is_active = true
    ORDER BY created_at DESC
    LIMIT 1;

    -- Return default if no active config found
    IF config_result IS NULL THEN
        config_result := jsonb_build_object(
            'enabled_levels', '["category", "subcategory", "product"]'::jsonb,
            'level_metadata', '{
                "category": {"label": "Categoría", "order": 1, "visible": true, "field": "category_name", "icon": "Folder"},
                "subcategory": {"label": "Subcategoría", "order": 2, "visible": true, "field": "subcategory_name", "icon": "FolderOpen"},
                "product": {"label": "Producto", "order": 5, "visible": true, "field": "product_name", "icon": "Package"}
            }'::jsonb
        );
    END IF;

    RETURN config_result;
END;
$$;

-- Add comment for the function
COMMENT ON FUNCTION m8_schema.get_active_hierarchy_config() IS
    'Returns the active product hierarchy configuration as JSONB. Falls back to default 3-level config if none found.';

-- Grant execute permission on the function
GRANT EXECUTE ON FUNCTION m8_schema.get_active_hierarchy_config() TO authenticated;

-- =====================================================
-- VALIDATION
-- =====================================================

-- Optional: Add a trigger to ensure only one active config at a time
CREATE OR REPLACE FUNCTION m8_schema.ensure_single_active_hierarchy_config()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.is_active = true THEN
        -- Deactivate all other configs
        UPDATE m8_schema.product_hierarchy_config
        SET is_active = false, updated_at = NOW()
        WHERE id != NEW.id AND is_active = true;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_ensure_single_active_hierarchy_config
    BEFORE INSERT OR UPDATE ON m8_schema.product_hierarchy_config
    FOR EACH ROW
    WHEN (NEW.is_active = true)
    EXECUTE FUNCTION m8_schema.ensure_single_active_hierarchy_config();

COMMENT ON TRIGGER trigger_ensure_single_active_hierarchy_config ON m8_schema.product_hierarchy_config IS
    'Ensures only one active hierarchy configuration exists at any time';
