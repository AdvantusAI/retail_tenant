-- ================================================================
-- FIX RLS POLICIES FOR SHARING
-- ================================================================
-- Ejecuta esto en Supabase SQL Editor
-- ================================================================

-- Agregar políticas de INSERT, UPDATE, DELETE para dashboard_shares

-- Policy: Users can share their own dashboards
DROP POLICY IF EXISTS  "Users can share their own dashboards"
    ON m8_schema.dashboard_shares
    FOR INSERT
    WITH CHECK (
        shared_by_user_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM m8_schema.user_dashboards
            WHERE id = dashboard_id
            AND user_id = auth.uid()
        )
    );

-- Policy: Users can update shares they created
DROP POLICY IF EXISTS  "Users can update their shares"
    ON m8_schema.dashboard_shares
    FOR UPDATE
    USING (shared_by_user_id = auth.uid());

-- Policy: Users can delete shares they created
DROP POLICY IF EXISTS  "Users can delete their shares"
    ON m8_schema.dashboard_shares
    FOR DELETE
    USING (shared_by_user_id = auth.uid());

-- Verificar que las políticas se crearon
SELECT
    schemaname,
    tablename,
    policyname,
    cmd as operation
FROM pg_policies
WHERE schemaname = 'm8_schema'
  AND tablename = 'dashboard_shares'
ORDER BY cmd, policyname;

-- Debería mostrar:
-- DELETE | Users can delete their shares
-- INSERT | Users can share their own dashboards
-- SELECT | Users can view shares for their dashboards
-- UPDATE | Users can update their shares
