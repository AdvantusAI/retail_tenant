-- ================================================================
-- CREATE USER_PREFERENCES TABLE IN M8_SCHEMA
-- ================================================================
-- This migration creates the user_preferences table from scratch
-- including Ollama configuration columns in m8_schema

-- Create user_preferences table in m8_schema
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

-- Add comments for documentation
COMMENT ON TABLE m8_schema.user_preferences IS 'Stores user preferences including Ollama LLM configuration';
COMMENT ON COLUMN m8_schema.user_preferences.user_id IS 'Reference to auth.users - one preference row per user';
COMMENT ON COLUMN m8_schema.user_preferences.ollama_endpoint IS 'Ollama server endpoint URL';
COMMENT ON COLUMN m8_schema.user_preferences.ollama_model IS 'Default Ollama model to use (e.g., llama3.2:3b, llama3.1:8b, mixtral:8x7b)';
COMMENT ON COLUMN m8_schema.user_preferences.ollama_enabled IS 'Whether Ollama integration is enabled';
COMMENT ON COLUMN m8_schema.user_preferences.ollama_temperature IS 'Temperature parameter for LLM generation (0-1)';

-- Create index on user_id for fast lookups
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON m8_schema.user_preferences(user_id);

-- Enable Row Level Security
ALTER TABLE m8_schema.user_preferences ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Users can only access their own preferences
DROP POLICY IF EXISTS  "Users can view their own preferences"
  ON m8_schema.user_preferences FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS  "Users can insert their own preferences"
  ON m8_schema.user_preferences FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS  "Users can update their own preferences"
  ON m8_schema.user_preferences FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS  "Users can delete their own preferences"
  ON m8_schema.user_preferences FOR DELETE
  USING (auth.uid() = user_id);

-- Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON m8_schema.user_preferences TO authenticated;
