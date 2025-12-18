-- ================================================================
-- CORREGIR POLÍTICAS RLS PARA CHATBOT
-- ================================================================
-- Este script asegura que las políticas RLS estén correctamente configuradas

-- ================================================================
-- PARTE 1: VERIFICAR Y CORREGIR chatbot_conversations
-- ================================================================

-- Eliminar políticas existentes
DROP POLICY IF EXISTS "Users can view their own conversations" ON m8_schema.chatbot_conversations;
DROP POLICY IF EXISTS "Users can insert their own conversations" ON m8_schema.chatbot_conversations;
DROP POLICY IF EXISTS "Users can update their own conversations" ON m8_schema.chatbot_conversations;
DROP POLICY IF EXISTS "Users can delete their own conversations" ON m8_schema.chatbot_conversations;

-- Crear políticas nuevas y correctas
CREATE POLICY "Users can view their own conversations"
  ON m8_schema.chatbot_conversations
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own conversations"
  ON m8_schema.chatbot_conversations
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own conversations"
  ON m8_schema.chatbot_conversations
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own conversations"
  ON m8_schema.chatbot_conversations
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- ================================================================
-- PARTE 2: VERIFICAR Y CORREGIR chatbot_messages
-- ================================================================

-- Eliminar políticas existentes
DROP POLICY IF EXISTS "Users can view messages in their conversations" ON m8_schema.chatbot_messages;
DROP POLICY IF EXISTS "Users can insert messages in their conversations" ON m8_schema.chatbot_messages;

-- Crear políticas más permisivas (para debugging)
CREATE POLICY "Users can view messages in their conversations"
  ON m8_schema.chatbot_messages
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM m8_schema.chatbot_conversations
      WHERE chatbot_conversations.id = chatbot_messages.conversation_id
        AND chatbot_conversations.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert messages in their conversations"
  ON m8_schema.chatbot_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM m8_schema.chatbot_conversations
      WHERE chatbot_conversations.id = chatbot_messages.conversation_id
        AND chatbot_conversations.user_id = auth.uid()
    )
  );

-- ================================================================
-- PARTE 3: VERIFICAR PERMISOS
-- ================================================================

-- Asegurar que authenticated tenga todos los permisos necesarios
GRANT USAGE ON SCHEMA m8_schema TO authenticated;
GRANT ALL ON m8_schema.chatbot_conversations TO authenticated;
GRANT ALL ON m8_schema.chatbot_messages TO authenticated;

-- ================================================================
-- PARTE 4: VERIFICACIÓN FINAL
-- ================================================================

-- Mostrar todas las políticas creadas
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd
FROM pg_policies
WHERE schemaname = 'm8_schema'
  AND tablename IN ('chatbot_conversations', 'chatbot_messages')
ORDER BY tablename, policyname;

-- Mostrar permisos otorgados
SELECT
  table_schema,
  table_name,
  grantee,
  privilege_type
FROM information_schema.table_privileges
WHERE table_schema = 'm8_schema'
  AND table_name IN ('chatbot_conversations', 'chatbot_messages')
  AND grantee = 'authenticated'
ORDER BY table_name, privilege_type;
