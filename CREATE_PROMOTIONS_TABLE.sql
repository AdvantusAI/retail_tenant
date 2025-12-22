-- Create promotions table for tracking promotions and their impact on demand forecasting
-- This table stores historical promotions to adjust forecasting models

CREATE TABLE IF NOT EXISTS m8_schema.promotions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  product_id VARCHAR(255),
  location_id VARCHAR(255),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  discount_percentage DECIMAL(5,2),
  impact_multiplier DECIMAL(5,2) DEFAULT 1.0, -- Multiplier for demand (e.g., 1.5 = 50% more demand)
  promotion_type VARCHAR(50) DEFAULT 'discount', -- discount, bogo, volume, seasonal, other
  status VARCHAR(50) DEFAULT 'scheduled', -- scheduled, active, completed
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_promotions_product ON m8_schema.promotions(product_id);
CREATE INDEX IF NOT EXISTS idx_promotions_location ON m8_schema.promotions(location_id);
CREATE INDEX IF NOT EXISTS idx_promotions_dates ON m8_schema.promotions(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_promotions_status ON m8_schema.promotions(status);

-- Add comments
COMMENT ON TABLE m8_schema.promotions IS 'Stores historical promotions to adjust demand forecasting models';
COMMENT ON COLUMN m8_schema.promotions.impact_multiplier IS 'Multiplier for demand impact (1.0 = no change, 1.5 = 50% increase, 2.0 = 100% increase)';
COMMENT ON COLUMN m8_schema.promotions.promotion_type IS 'Type of promotion: discount, bogo (buy one get one), volume, seasonal, other';

-- Enable RLS (Row Level Security)
ALTER TABLE m8_schema.promotions ENABLE ROW LEVEL SECURITY;

-- Create policy: Users can only see their own promotions or promotions for their company
CREATE POLICY "Users can view promotions" ON m8_schema.promotions
  FOR SELECT
  USING (true); -- Adjust based on your security requirements

-- Create policy: Users can insert their own promotions
CREATE POLICY "Users can insert promotions" ON m8_schema.promotions
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create policy: Users can update their own promotions
CREATE POLICY "Users can update promotions" ON m8_schema.promotions
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Create policy: Users can delete their own promotions
CREATE POLICY "Users can delete promotions" ON m8_schema.promotions
  FOR DELETE
  USING (auth.uid() = user_id);

