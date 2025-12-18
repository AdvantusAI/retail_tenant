-- ================================================================
-- ENHANCE CHATBOT TABLES FOR METADATA STORAGE IN M8_SCHEMA
-- ================================================================
-- This migration creates chatbot tables in m8_schema for consistency

-- Ensure chatbot_conversations table exists in m8_schema
CREATE TABLE IF NOT EXISTS m8_schema.chatbot_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    conversation_title TEXT NOT NULL DEFAULT 'Nueva Conversación',
    context_filters JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure chatbot_messages table exists with enhanced metadata in m8_schema
CREATE TABLE IF NOT EXISTS m8_schema.chatbot_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID REFERENCES m8_schema.chatbot_conversations(id) ON DELETE CASCADE,
    message_type TEXT CHECK (message_type IN ('user', 'assistant')),
    content TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_chatbot_conversations_user_id ON m8_schema.chatbot_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_conversations_updated_at ON m8_schema.chatbot_conversations(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_chatbot_messages_conversation_id ON m8_schema.chatbot_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_messages_created_at ON m8_schema.chatbot_messages(created_at);

-- Add RLS policies for chatbot_conversations
ALTER TABLE m8_schema.chatbot_conversations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS  "Users can view their own conversations"
  ON m8_schema.chatbot_conversations FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS  "Users can insert their own conversations"
  ON m8_schema.chatbot_conversations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS  "Users can update their own conversations"
  ON m8_schema.chatbot_conversations FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS  "Users can delete their own conversations"
  ON m8_schema.chatbot_conversations FOR DELETE
  USING (auth.uid() = user_id);

-- Add RLS policies for chatbot_messages
ALTER TABLE m8_schema.chatbot_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS  "Users can view messages in their conversations"
  ON m8_schema.chatbot_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM m8_schema.chatbot_conversations
      WHERE chatbot_conversations.id = chatbot_messages.conversation_id
        AND chatbot_conversations.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS  "Users can insert messages in their conversations"
  ON m8_schema.chatbot_messages FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM m8_schema.chatbot_conversations
      WHERE chatbot_conversations.id = chatbot_messages.conversation_id
        AND chatbot_conversations.user_id = auth.uid()
    )
  );

-- Add comments for documentation
COMMENT ON TABLE m8_schema.chatbot_conversations IS 'Stores chatbot conversation sessions';
COMMENT ON TABLE m8_schema.chatbot_messages IS 'Stores individual messages within chatbot conversations';
COMMENT ON COLUMN m8_schema.chatbot_messages.metadata IS 'Stores prompt_type, model_used, data_sources, tokens_used, etc.';

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON m8_schema.chatbot_conversations TO authenticated;
GRANT SELECT, INSERT ON m8_schema.chatbot_messages TO authenticated;
