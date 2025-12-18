-- ================================================================
-- VERIFICAR FUNCIÓN RPC
-- ================================================================

-- 1. Verificar si la función existe
SELECT
    routine_name,
    routine_type,
    routine_schema
FROM information_schema.routines
WHERE routine_schema = 'm8_schema'
  AND routine_name = 'execute_semantic_query';

-- 2. Si no existe, créala aquí:
CREATE OR REPLACE FUNCTION m8_schema.execute_semantic_query(query_sql TEXT)
RETURNS TABLE(result JSONB)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Basic SQL injection protection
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

-- 3. Dar permisos
GRANT EXECUTE ON FUNCTION m8_schema.execute_semantic_query(TEXT) TO authenticated;

-- 4. Probar la función con una query simple
SELECT m8_schema.execute_semantic_query('
    SELECT
        product_id,
        location_node_id,
        time_bucket,
        SUM(COALESCE(forecast_value, 0)) as value
    FROM m8_schema.forecast_snapshots
    GROUP BY product_id, location_node_id, time_bucket
    ORDER BY time_bucket DESC
    LIMIT 5
');
