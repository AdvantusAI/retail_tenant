-- Insert demo promotions data for product_id: 1111009477 and location_code: 6187
-- These promotions demonstrate different types and their impact on demand forecasting

-- First, get a user_id to associate with the promotions
-- Using the first user from auth.users or a specific user
DO $$
DECLARE
  demo_user_id UUID;
  demo_location_id VARCHAR(255) := '6187';
  demo_product_id VARCHAR(255) := '1111009477';
BEGIN
  -- Get first available user_id (or use a specific one)
  SELECT id INTO demo_user_id 
  FROM auth.users 
  LIMIT 1;
  
  -- If no user exists, we'll use NULL (adjust based on your RLS policies)
  IF demo_user_id IS NULL THEN
    demo_user_id := gen_random_uuid(); -- Fallback, adjust as needed
  END IF;

  -- Insert demo promotions for the specified product and location
  
  -- 1. Black Friday 2023 - High impact seasonal promotion
  INSERT INTO m8_schema.promotions (
    user_id,
    name,
    description,
    product_id,
    location_id,
    start_date,
    end_date,
    discount_percentage,
    impact_multiplier,
    promotion_type,
    status,
    created_at,
    updated_at
  ) VALUES (
    demo_user_id,
    'Black Friday 2023',
    'Promoción de Black Friday con descuento del 30% y aumento esperado de demanda del 150%',
    demo_product_id,
    demo_location_id,
    '2023-11-24',
    '2023-11-27',
    30.00,
    2.5, -- 150% increase in demand
    'seasonal',
    'completed',
    NOW() - INTERVAL '1 year',
    NOW() - INTERVAL '1 year'
  ) ON CONFLICT DO NOTHING;

  -- 2. Navidad 2023 - Seasonal peak (flu season for antigripal products)
  INSERT INTO m8_schema.promotions (
    user_id,
    name,
    description,
    product_id,
    location_id,
    start_date,
    end_date,
    discount_percentage,
    impact_multiplier,
    promotion_type,
    status,
    created_at,
    updated_at
  ) VALUES (
    demo_user_id,
    'Promoción Navideña 2023',
    'Promoción especial de temporada navideña con aumento de demanda estacional',
    demo_product_id,
    demo_location_id,
    '2023-12-15',
    '2023-12-31',
    20.00,
    3.0, -- 200% increase (very high for flu season)
    'seasonal',
    'completed',
    NOW() - INTERVAL '11 months',
    NOW() - INTERVAL '11 months'
  ) ON CONFLICT DO NOTHING;

  -- 3. Enero 2024 - Post-holiday promotion
  INSERT INTO m8_schema.promotions (
    user_id,
    name,
    description,
    product_id,
    location_id,
    start_date,
    end_date,
    discount_percentage,
    impact_multiplier,
    promotion_type,
    status,
    created_at,
    updated_at
  ) VALUES (
    demo_user_id,
    'Promoción Enero 2024',
    'Promoción post-navideña para mantener demanda elevada',
    demo_product_id,
    demo_location_id,
    '2024-01-05',
    '2024-01-15',
    15.00,
    2.2, -- 120% increase
    'discount',
    'completed',
    NOW() - INTERVAL '10 months',
    NOW() - INTERVAL '10 months'
  ) ON CONFLICT DO NOTHING;

  -- 4. Verano 2024 - Low season promotion
  INSERT INTO m8_schema.promotions (
    user_id,
    name,
    description,
    product_id,
    location_id,
    start_date,
    end_date,
    discount_percentage,
    impact_multiplier,
    promotion_type,
    status,
    created_at,
    updated_at
  ) VALUES (
    demo_user_id,
    'Promoción Verano 2024',
    'Promoción de verano para estimular demanda en temporada baja',
    demo_product_id,
    demo_location_id,
    '2024-07-01',
    '2024-07-15',
    25.00,
    1.4, -- 40% increase (lower impact in summer)
    'volume',
    'completed',
    NOW() - INTERVAL '4 months',
    NOW() - INTERVAL '4 months'
  ) ON CONFLICT DO NOTHING;

  -- 5. Black Friday 2024 - Scheduled for future
  INSERT INTO m8_schema.promotions (
    user_id,
    name,
    description,
    product_id,
    location_id,
    start_date,
    end_date,
    discount_percentage,
    impact_multiplier,
    promotion_type,
    status,
    created_at,
    updated_at
  ) VALUES (
    demo_user_id,
    'Black Friday 2024',
    'Promoción planificada para Black Friday 2024',
    demo_product_id,
    demo_location_id,
    '2024-11-29',
    '2024-12-02',
    35.00,
    2.8, -- 180% increase expected
    'seasonal',
    'completed',
    NOW() - INTERVAL '1 month',
    NOW() - INTERVAL '1 month'
  ) ON CONFLICT DO NOTHING;

  -- 6. Navidad 2024 - Current/Active promotion
  INSERT INTO m8_schema.promotions (
    user_id,
    name,
    description,
    product_id,
    location_id,
    start_date,
    end_date,
    discount_percentage,
    impact_multiplier,
    promotion_type,
    status,
    created_at,
    updated_at
  ) VALUES (
    demo_user_id,
    'Promoción Navideña 2024',
    'Promoción navideña activa con alto impacto en demanda estacional',
    demo_product_id,
    demo_location_id,
    '2024-12-10',
    '2024-12-31',
    25.00,
    3.2, -- 220% increase (peak flu season)
    'seasonal',
    'active',
    NOW() - INTERVAL '2 weeks',
    NOW() - INTERVAL '2 weeks'
  ) ON CONFLICT DO NOTHING;

  -- 7. BOGO Promotion - Buy One Get One
  INSERT INTO m8_schema.promotions (
    user_id,
    name,
    description,
    product_id,
    location_id,
    start_date,
    end_date,
    discount_percentage,
    impact_multiplier,
    promotion_type,
    status,
    created_at,
    updated_at
  ) VALUES (
    demo_user_id,
    'Compra 1 Lleva 2 - Marzo 2024',
    'Promoción BOGO para incrementar volumen de ventas',
    demo_product_id,
    demo_location_id,
    '2024-03-01',
    '2024-03-10',
    50.00, -- Effectively 50% discount
    1.8, -- 80% increase in units sold
    'bogo',
    'completed',
    NOW() - INTERVAL '8 months',
    NOW() - INTERVAL '8 months'
  ) ON CONFLICT DO NOTHING;

  -- 8. Volume Discount - May 2024
  INSERT INTO m8_schema.promotions (
    user_id,
    name,
    description,
    product_id,
    location_id,
    start_date,
    end_date,
    discount_percentage,
    impact_multiplier,
    promotion_type,
    status,
    created_at,
    updated_at
  ) VALUES (
    demo_user_id,
    'Descuento por Volumen Mayo 2024',
    'Promoción de descuento por volumen para mayoristas',
    demo_product_id,
    demo_location_id,
    '2024-05-15',
    '2024-05-25',
    20.00,
    1.6, -- 60% increase
    'volume',
    'completed',
    NOW() - INTERVAL '6 months',
    NOW() - INTERVAL '6 months'
  ) ON CONFLICT DO NOTHING;

  RAISE NOTICE 'Demo promotions inserted successfully for product_id: % and location_code: %', demo_product_id, demo_location_id;
END $$;

-- Verify the inserted data
SELECT 
  id,
  name,
  promotion_type,
  start_date,
  end_date,
  discount_percentage,
  impact_multiplier,
  status,
  product_id,
  location_id
FROM m8_schema.promotions
WHERE product_id = '1111009477' AND location_id = '6187'
ORDER BY start_date DESC;

