-- ================================================================
-- FIX: execute_semantic_query para usar m8_schema por defecto
-- ================================================================

-- Recrear la función con search_path correcto
CREATE OR REPLACE FUNCTION m8_schema.execute_semantic_query(query_sql TEXT)
RETURNS TABLE(result JSONB)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = m8_schema, public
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
EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Query execution error: %', SQLERRM;
END;
$$;

-- Dar permisos
GRANT EXECUTE ON FUNCTION m8_schema.execute_semantic_query(TEXT) TO authenticated;

-- Probar
SELECT m8_schema.execute_semantic_query('
    SELECT product_id, product_name FROM products LIMIT 3
');

-- Debería funcionar sin m8_schema. prefix ahora
