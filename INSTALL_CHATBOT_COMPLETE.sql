-- ================================================================
-- INSTALACIÓN COMPLETA DEL SISTEMA DE CHATBOT CON OLLAMA
-- ================================================================
-- Este script crea TODAS las tablas necesarias en m8_schema en un solo paso
-- Ejecutar en Supabase SQL Editor

-- ================================================================
-- PASO 1: CREAR TABLA USER_PREFERENCES
-- ================================================================
CREATE TABLE IF NOT EXISTS m8_schema.user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    ollama_endpoint TEXT DEFAULT 'http://localhost:11434',
    ollama_model TEXT DEFAULT 'llama3.2:3b',
    ollama_enabled BOOLEAN DEFAULT true,
    ollama_temperature NUMERIC DEFAULT 0.7,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Agregar comentarios
COMMENT ON TABLE m8_schema.user_preferences IS 'Stores user preferences including Ollama LLM configuration';
COMMENT ON COLUMN m8_schema.user_preferences.user_id IS 'Reference to auth.users - one preference row per user';
COMMENT ON COLUMN m8_schema.user_preferences.ollama_endpoint IS 'Ollama server endpoint URL';
COMMENT ON COLUMN m8_schema.user_preferences.ollama_model IS 'Default Ollama model (llama3.2:3b, llama3.1:8b, mixtral:8x7b)';
COMMENT ON COLUMN m8_schema.user_preferences.ollama_enabled IS 'Whether Ollama integration is enabled';
COMMENT ON COLUMN m8_schema.user_preferences.ollama_temperature IS 'Temperature parameter for LLM (0-1)';

-- Crear índice
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON m8_schema.user_preferences(user_id);

-- Habilitar RLS
ALTER TABLE m8_schema.user_preferences ENABLE ROW LEVEL SECURITY;

-- Eliminar políticas antiguas si existen
DROP POLICY IF EXISTS "Users can view their own preferences" ON m8_schema.user_preferences;
DROP POLICY IF EXISTS "Users can insert their own preferences" ON m8_schema.user_preferences;
DROP POLICY IF EXISTS "Users can update their own preferences" ON m8_schema.user_preferences;
DROP POLICY IF EXISTS "Users can delete their own preferences" ON m8_schema.user_preferences;

-- Crear políticas RLS
CREATE POLICY "Users can view their own preferences"
  ON m8_schema.user_preferences FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own preferences"
  ON m8_schema.user_preferences FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own preferences"
  ON m8_schema.user_preferences FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own preferences"
  ON m8_schema.user_preferences FOR DELETE
  USING (auth.uid() = user_id);

-- ================================================================
-- PASO 2: CREAR TABLA CHATBOT_CONVERSATIONS
-- ================================================================
CREATE TABLE IF NOT EXISTS m8_schema.chatbot_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    conversation_title TEXT NOT NULL DEFAULT 'Nueva Conversación',
    context_filters JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Comentarios
COMMENT ON TABLE m8_schema.chatbot_conversations IS 'Stores chatbot conversation sessions';

-- Índices
CREATE INDEX IF NOT EXISTS idx_chatbot_conversations_user_id ON m8_schema.chatbot_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_conversations_updated_at ON m8_schema.chatbot_conversations(updated_at DESC);

-- Habilitar RLS
ALTER TABLE m8_schema.chatbot_conversations ENABLE ROW LEVEL SECURITY;

-- Eliminar políticas antiguas
DROP POLICY IF EXISTS "Users can view their own conversations" ON m8_schema.chatbot_conversations;
DROP POLICY IF EXISTS "Users can insert their own conversations" ON m8_schema.chatbot_conversations;
DROP POLICY IF EXISTS "Users can update their own conversations" ON m8_schema.chatbot_conversations;
DROP POLICY IF EXISTS "Users can delete their own conversations" ON m8_schema.chatbot_conversations;

-- Crear políticas RLS
CREATE POLICY "Users can view their own conversations"
  ON m8_schema.chatbot_conversations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own conversations"
  ON m8_schema.chatbot_conversations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own conversations"
  ON m8_schema.chatbot_conversations FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own conversations"
  ON m8_schema.chatbot_conversations FOR DELETE
  USING (auth.uid() = user_id);

-- ================================================================
-- PASO 3: CREAR TABLA CHATBOT_MESSAGES
-- ================================================================
CREATE TABLE IF NOT EXISTS m8_schema.chatbot_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID REFERENCES m8_schema.chatbot_conversations(id) ON DELETE CASCADE,
    message_type TEXT CHECK (message_type IN ('user', 'assistant')),
    content TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Comentarios
COMMENT ON TABLE m8_schema.chatbot_messages IS 'Stores individual messages within chatbot conversations';
COMMENT ON COLUMN m8_schema.chatbot_messages.metadata IS 'Stores prompt_type, model_used, data_sources, tokens_used, etc.';

-- Índices
CREATE INDEX IF NOT EXISTS idx_chatbot_messages_conversation_id ON m8_schema.chatbot_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_messages_created_at ON m8_schema.chatbot_messages(created_at);

-- Habilitar RLS
ALTER TABLE m8_schema.chatbot_messages ENABLE ROW LEVEL SECURITY;

-- Eliminar políticas antiguas
DROP POLICY IF EXISTS "Users can view messages in their conversations" ON m8_schema.chatbot_messages;
DROP POLICY IF EXISTS "Users can insert messages in their conversations" ON m8_schema.chatbot_messages;

-- Crear políticas RLS
CREATE POLICY "Users can view messages in their conversations"
  ON m8_schema.chatbot_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM m8_schema.chatbot_conversations
      WHERE chatbot_conversations.id = chatbot_messages.conversation_id
        AND chatbot_conversations.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert messages in their conversations"
  ON m8_schema.chatbot_messages FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM m8_schema.chatbot_conversations
      WHERE chatbot_conversations.id = chatbot_messages.conversation_id
        AND chatbot_conversations.user_id = auth.uid()
    )
  );

-- ================================================================
-- PASO 4: OTORGAR PERMISOS
-- ================================================================
GRANT SELECT, INSERT, UPDATE, DELETE ON m8_schema.user_preferences TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON m8_schema.chatbot_conversations TO authenticated;
GRANT SELECT, INSERT ON m8_schema.chatbot_messages TO authenticated;

-- ================================================================
-- PASO 5: VERIFICACIÓN FINAL
-- ================================================================
-- Verificar que las tablas se crearon correctamente
SELECT 'Tablas creadas exitosamente:' as status;
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'm8_schema'
  AND table_name IN ('user_preferences', 'chatbot_conversations', 'chatbot_messages')
ORDER BY table_name;

-- Verificar políticas RLS
SELECT 'Políticas RLS configuradas:' as status;
SELECT tablename, policyname
FROM pg_policies
WHERE schemaname = 'm8_schema'
  AND tablename IN ('user_preferences', 'chatbot_conversations', 'chatbot_messages')
ORDER BY tablename, policyname;
