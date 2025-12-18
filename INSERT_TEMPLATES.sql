-- ================================================================
-- INSERTAR TEMPLATES MANUALMENTE
-- ================================================================
-- Si los templates no aparecen, ejecuta este script
-- ================================================================

-- Primero, limpiamos templates existentes (opcional)
DELETE FROM m8_schema.dashboard_templates;

-- Template 1: Forecast Accuracy Overview
INSERT INTO m8_schema.dashboard_templates (
    template_name,
    template_description,
    template_config,
    category,
    is_active
) VALUES (
    'Forecast Accuracy Overview',
    'Monitor forecast accuracy across products and customers',
    '{
        "id": "template-forecast-accuracy",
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
    'Demand Planning',
    true
);

-- Template 2: Inventory Health Dashboard
INSERT INTO m8_schema.dashboard_templates (
    template_name,
    template_description,
    template_config,
    category,
    is_active
) VALUES (
    'Inventory Health Dashboard',
    'Monitor inventory levels and turnover rates',
    '{
        "id": "template-inventory-health",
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
    'Inventory Management',
    true
);

-- Template 3: Demand Overview
INSERT INTO m8_schema.dashboard_templates (
    template_name,
    template_description,
    template_config,
    category,
    is_active
) VALUES (
    'Demand Overview',
    'Track total demand and fill rates',
    '{
        "id": "template-demand-overview",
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
    'Demand Planning',
    true
);

-- Verificar que se insertaron
SELECT
    'Templates insertados' as status,
    COUNT(*) as total
FROM m8_schema.dashboard_templates;

-- Ver los templates
SELECT
    template_name,
    category,
    is_active
FROM m8_schema.dashboard_templates
ORDER BY category, template_name;
