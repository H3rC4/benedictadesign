-- ============================================================
-- Benedicta Design E-commerce Schema
-- Supabase PostgreSQL
-- ============================================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. LOOKUP TABLES
-- ============================================================

CREATE TABLE countries (
  code VARCHAR(2) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  name_en VARCHAR(100) NOT NULL,
  is_eu BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  phone_prefix VARCHAR(5),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE currencies (
  code VARCHAR(3) PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  symbol VARCHAR(5),
  is_active BOOLEAN DEFAULT true,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 2. CUSTOMERS (extends supabase auth.users)
-- ============================================================

CREATE TABLE customers (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  phone VARCHAR(20),
  is_guest BOOLEAN DEFAULT false,
  stripe_customer_id VARCHAR(100),
  vat_number VARCHAR(50),
  marketing_consent BOOLEAN DEFAULT false,
  role VARCHAR(20) DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE customer_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  type VARCHAR(20) DEFAULT 'both' CHECK (type IN ('shipping', 'billing', 'both')),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  company_name VARCHAR(150),
  address_line1 VARCHAR(255) NOT NULL,
  address_line2 VARCHAR(255),
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100),
  postal_code VARCHAR(20) NOT NULL,
  country_code VARCHAR(2) NOT NULL REFERENCES countries(code),
  phone VARCHAR(20),
  vat_number VARCHAR(50),
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 3. TAXATION (VAT/VIES/OSS)
-- ============================================================

CREATE TABLE vat_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code VARCHAR(2) NOT NULL REFERENCES countries(code),
  rate DECIMAL(5,4) NOT NULL,
  type VARCHAR(20) DEFAULT 'standard',
  is_oss BOOLEAN DEFAULT false,
  valid_from TIMESTAMPTZ DEFAULT now(),
  valid_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 4. PRODUCTS CATALOG
-- ============================================================

CREATE TYPE product_type AS ENUM ('physical', 'digital', 'customizable');

CREATE TABLE product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  name_en VARCHAR(100),
  slug VARCHAR(120) UNIQUE NOT NULL,
  parent_id UUID REFERENCES product_categories(id),
  description TEXT,
  description_en TEXT,
  image_url TEXT,
  sort_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  name_en VARCHAR(255),
  slug VARCHAR(255) UNIQUE NOT NULL,
  sku VARCHAR(100) UNIQUE,
  description TEXT,
  description_en TEXT,
  short_description TEXT,
  short_description_en TEXT,
  type product_type NOT NULL DEFAULT 'physical',
  price DECIMAL(12,2) NOT NULL CHECK (price >= 0),
  compare_at_price DECIMAL(12,2) CHECK (compare_at_price >= 0),
  cost_price DECIMAL(12,2) CHECK (cost_price >= 0),
  category_id UUID REFERENCES product_categories(id),
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  weight DECIMAL(8,2),
  weight_unit VARCHAR(10) DEFAULT 'kg',
  meta_title VARCHAR(255),
  meta_description TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt_text VARCHAR(255),
  alt_text_en VARCHAR(255),
  sort_order INT DEFAULT 0,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE product_custom_fields (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  label VARCHAR(150) NOT NULL,
  label_en VARCHAR(150),
  field_type VARCHAR(20) NOT NULL CHECK (field_type IN ('text', 'textarea', 'file', 'select', 'checkbox', 'date')),
  is_required BOOLEAN DEFAULT false,
  options JSONB,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 5. INVENTORY (physical products only)
-- ============================================================

CREATE TABLE inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id),
  quantity INT NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  reserved_quantity INT NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
  available_quantity INT GENERATED ALWAYS AS (quantity - reserved_quantity) STORED,
  low_stock_threshold INT DEFAULT 5,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 6. SHIPPING
-- ============================================================

CREATE TABLE shipping_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  name_en VARCHAR(100),
  countries VARCHAR(2)[] NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE shipping_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_id UUID NOT NULL REFERENCES shipping_zones(id),
  name VARCHAR(100) NOT NULL,
  min_order_value DECIMAL(12,2),
  max_order_value DECIMAL(12,2),
  price DECIMAL(12,2) NOT NULL CHECK (price >= 0),
  delivery_time_min INT,
  delivery_time_max INT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 7. COUPONS
-- ============================================================

CREATE TYPE coupon_type AS ENUM ('percentage', 'fixed_amount', 'free_shipping');

CREATE TABLE coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  type coupon_type NOT NULL,
  value DECIMAL(12,2) NOT NULL CHECK (value >= 0),
  min_purchase_amount DECIMAL(12,2) DEFAULT 0.00,
  max_discount_amount DECIMAL(12,2),
  max_uses INT,
  max_uses_per_customer INT DEFAULT 1,
  current_uses INT DEFAULT 0,
  starts_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 8. CART
-- ============================================================

CREATE TABLE carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES customers(id),
  session_id VARCHAR(100),
  email VARCHAR(255),
  currency VARCHAR(3) DEFAULT 'EUR' REFERENCES currencies(code),
  coupon_id UUID REFERENCES coupons(id),
  subtotal DECIMAL(12,2) DEFAULT 0.00,
  discount_total DECIMAL(12,2) DEFAULT 0.00,
  shipping_total DECIMAL(12,2) DEFAULT 0.00,
  tax_total DECIMAL(12,2) DEFAULT 0.00,
  grand_total DECIMAL(12,2) DEFAULT 0.00,
  status VARCHAR(20) DEFAULT 'active',
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(12,2) NOT NULL,
  total_price DECIMAL(12,2) NOT NULL,
  custom_field_values JSONB,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 9. ORDERS
-- ============================================================

CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded');
CREATE TYPE payment_status AS ENUM ('pending', 'authorized', 'paid', 'failed', 'refunded', 'partially_refunded');

CREATE TABLE order_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type VARCHAR(20) NOT NULL CHECK (type IN ('shipping', 'billing')),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  company_name VARCHAR(150),
  address_line1 VARCHAR(255) NOT NULL,
  address_line2 VARCHAR(255),
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100),
  postal_code VARCHAR(20) NOT NULL,
  country_code VARCHAR(2) NOT NULL REFERENCES countries(code),
  phone VARCHAR(20),
  vat_number VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES customers(id),
  cart_id UUID REFERENCES carts(id),
  order_number VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  status order_status DEFAULT 'pending',
  payment_status payment_status DEFAULT 'pending',
  currency VARCHAR(3) DEFAULT 'EUR' REFERENCES currencies(code),
  subtotal DECIMAL(12,2) NOT NULL,
  discount_total DECIMAL(12,2) DEFAULT 0.00,
  shipping_total DECIMAL(12,2) DEFAULT 0.00,
  tax_total DECIMAL(12,2) DEFAULT 0.00,
  grand_total DECIMAL(12,2) NOT NULL,
  coupon_id UUID REFERENCES coupons(id),
  coupon_code VARCHAR(100),
  shipping_address_id UUID REFERENCES order_addresses(id),
  billing_address_id UUID REFERENCES order_addresses(id),
  shipping_rate_id UUID REFERENCES shipping_rates(id),
  tracking_number VARCHAR(100),
  vat_amount DECIMAL(12,2) DEFAULT 0.00,
  vat_rate DECIMAL(5,4),
  notes TEXT,
  internal_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  product_name VARCHAR(255) NOT NULL,
  product_name_en VARCHAR(255),
  product_sku VARCHAR(100),
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(12,2) NOT NULL,
  total_price DECIMAL(12,2) NOT NULL,
  tax_rate DECIMAL(5,4) DEFAULT 0.0000,
  tax_amount DECIMAL(12,2) DEFAULT 0.00,
  custom_field_values JSONB,
  is_digital BOOLEAN DEFAULT false,
  download_limit INT DEFAULT 5,
  download_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE order_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status VARCHAR(50) NOT NULL,
  previous_status VARCHAR(50),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 10. PAYMENTS
-- ============================================================

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id),
  customer_id UUID REFERENCES customers(id),
  amount DECIMAL(12,2) NOT NULL,
  currency VARCHAR(3) NOT NULL,
  payment_provider VARCHAR(50) NOT NULL DEFAULT 'stripe',
  provider_payment_id VARCHAR(255),
  status VARCHAR(20) DEFAULT 'pending',
  receipt_url TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 11. DIGITAL DOWNLOADS & CONSENT
-- ============================================================

CREATE TABLE download_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id),
  customer_id UUID REFERENCES customers(id),
  consent_text TEXT NOT NULL,
  consent_text_en TEXT,
  ip_address INET,
  user_agent TEXT,
  consent_given_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE digital_downloads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_item_id UUID NOT NULL REFERENCES order_items(id),
  product_id UUID NOT NULL REFERENCES products(id),
  file_name VARCHAR(255) NOT NULL,
  file_path TEXT NOT NULL,
  file_size BIGINT,
  mime_type VARCHAR(100),
  download_count INT DEFAULT 0,
  max_downloads INT DEFAULT 5,
  expires_at TIMESTAMPTZ,
  requires_consent BOOLEAN DEFAULT true,
  consent_id UUID REFERENCES download_consents(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 12. REVIEWS
-- ============================================================

CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id),
  customer_id UUID REFERENCES customers(id),
  order_id UUID REFERENCES orders(id),
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title VARCHAR(200),
  content TEXT,
  is_verified_purchase BOOLEAN DEFAULT false,
  is_approved BOOLEAN DEFAULT false,
  helpful_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- 13. WEBHOOKS
-- ============================================================

CREATE TABLE processed_webhook_events (
  id TEXT PRIMARY KEY,
  provider VARCHAR(50) NOT NULL DEFAULT 'stripe',
  type TEXT NOT NULL,
  processed_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_type ON products(type);
CREATE INDEX idx_products_featured ON products(is_featured, created_at) WHERE is_active = true;

CREATE INDEX idx_inventory_product ON inventory(product_id);
CREATE INDEX idx_inventory_low_stock ON inventory(available_quantity, low_stock_threshold);

CREATE INDEX idx_carts_customer ON carts(customer_id);
CREATE INDEX idx_carts_session ON carts(session_id);

CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_orders_created_at ON orders(created_at);

CREATE INDEX idx_reviews_product ON reviews(product_id) WHERE is_approved = true;
CREATE INDEX idx_reviews_customer ON reviews(customer_id);

CREATE INDEX idx_coupons_code ON coupons(code);

-- ============================================================
-- RLS POLICIES
-- ============================================================

ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE digital_downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE download_consents ENABLE ROW LEVEL SECURITY;

-- Customers: own record or admin
CREATE POLICY customers_select_own ON customers FOR SELECT
  USING (id = auth.uid() OR role = 'admin');

CREATE POLICY customers_update_own ON customers FOR UPDATE
  USING (id = auth.uid());

-- Addresses: own only
CREATE POLICY addresses_select_own ON customer_addresses FOR SELECT
  USING (customer_id = auth.uid());

CREATE POLICY addresses_modify_own ON customer_addresses FOR ALL
  USING (customer_id = auth.uid());

-- Carts: by customer or session
CREATE POLICY carts_select_access ON carts FOR SELECT
  USING (customer_id = auth.uid() OR session_id = current_setting('app.session_id', true));

CREATE POLICY carts_modify_access ON carts FOR ALL
  USING (customer_id = auth.uid() OR session_id = current_setting('app.session_id', true));

-- Cart items: through cart
CREATE POLICY cart_items_select_access ON cart_items FOR SELECT
  USING (EXISTS (SELECT 1 FROM carts WHERE carts.id = cart_items.cart_id AND carts.customer_id = auth.uid()));

CREATE POLICY cart_items_modify_access ON cart_items FOR ALL
  USING (EXISTS (SELECT 1 FROM carts WHERE carts.id = cart_items.cart_id AND carts.customer_id = auth.uid()));

-- Orders: own only
CREATE POLICY orders_select_own ON orders FOR SELECT
  USING (customer_id = auth.uid());

-- Order items: through order
CREATE POLICY order_items_select_own ON order_items FOR SELECT
  USING (EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.customer_id = auth.uid()));

-- Payments: through order
CREATE POLICY payments_select_own ON payments FOR SELECT
  USING (EXISTS (SELECT 1 FROM orders WHERE orders.id = payments.order_id AND orders.customer_id = auth.uid()));

-- Downloads: through order item
CREATE POLICY downloads_select_own ON digital_downloads FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM order_items
    JOIN orders ON orders.id = order_items.order_id
    WHERE order_items.id = digital_downloads.order_item_id
    AND orders.customer_id = auth.uid()
  ));

-- Reviews: read approved, write own
CREATE POLICY reviews_select_public ON reviews FOR SELECT
  USING (is_approved = true);

CREATE POLICY reviews_insert_own ON reviews FOR INSERT
  WITH CHECK (customer_id = auth.uid());

CREATE POLICY reviews_update_own ON reviews FOR UPDATE
  USING (customer_id = auth.uid());

-- Download consents: through order
CREATE POLICY consents_select_own ON download_consents FOR SELECT
  USING (EXISTS (SELECT 1 FROM orders WHERE orders.id = download_consents.order_id AND orders.customer_id = auth.uid()));

-- ============================================================
-- SEED DATA
-- ============================================================

INSERT INTO currencies (code, name, symbol, is_active, is_default) VALUES
('EUR', 'Euro', '€', true, true),
('USD', 'US Dollar', '$', true, false);

INSERT INTO countries (code, name, name_en, is_eu, is_active, phone_prefix) VALUES
('IT', 'Italia', 'Italy', true, true, '+39'),
('FR', 'Francia', 'France', true, true, '+33'),
('DE', 'Germania', 'Germany', true, true, '+49'),
('ES', 'Spagna', 'Spain', true, true, '+34'),
('AT', 'Austria', 'Austria', true, true, '+43'),
('BE', 'Belgio', 'Belgium', true, true, '+32'),
('NL', 'Paesi Bassi', 'Netherlands', true, true, '+31'),
('PT', 'Portogallo', 'Portugal', true, true, '+351'),
('CH', 'Svizzera', 'Switzerland', false, true, '+41'),
('GB', 'Regno Unito', 'United Kingdom', false, true, '+44'),
('US', 'Stati Uniti', 'United States', false, true, '+1');

INSERT INTO vat_rates (country_code, rate, type, is_oss) VALUES
('IT', 0.2200, 'standard', false),
('FR', 0.2000, 'standard', true),
('DE', 0.1900, 'standard', true),
('ES', 0.2100, 'standard', true),
('AT', 0.2000, 'standard', true),
('BE', 0.2100, 'standard', true),
('NL', 0.2100, 'standard', true),
('PT', 0.2300, 'standard', true),
('CH', 0.0770, 'standard', false),
('GB', 0.2000, 'standard', false);

INSERT INTO shipping_zones (name, name_en, countries, is_active) VALUES
('Italia', 'Italy', ARRAY['IT'], true),
('Europa UE', 'EU Europe', ARRAY['FR', 'DE', 'ES', 'AT', 'BE', 'NL', 'PT'], true),
('Europa non-UE', 'Non-EU Europe', ARRAY['CH', 'GB'], true),
('Resto del mondo', 'Rest of World', ARRAY['US'], true);

INSERT INTO shipping_rates (zone_id, name, price, delivery_time_min, delivery_time_max, is_active) VALUES
((SELECT id FROM shipping_zones WHERE name = 'Italia'), 'Standard', 6.90, 3, 5, true),
((SELECT id FROM shipping_zones WHERE name = 'Italia'), 'Express', 12.90, 1, 2, true),
((SELECT id FROM shipping_zones WHERE name = 'Europa UE'), 'Standard', 14.90, 5, 10, true),
((SELECT id FROM shipping_zones WHERE name = 'Europa non-UE'), 'Standard', 19.90, 7, 14, true),
((SELECT id FROM shipping_zones WHERE name = 'Resto del mondo'), 'Standard', 29.90, 10, 20, true);

-- ============================================================
-- TRIGGER: auto-update updated_at
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customer_addresses_updated_at BEFORE UPDATE ON customer_addresses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_product_categories_updated_at BEFORE UPDATE ON product_categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_inventory_updated_at BEFORE UPDATE ON inventory FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_shipping_zones_updated_at BEFORE UPDATE ON shipping_zones FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_shipping_rates_updated_at BEFORE UPDATE ON shipping_rates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_coupons_updated_at BEFORE UPDATE ON coupons FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_carts_updated_at BEFORE UPDATE ON carts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cart_items_updated_at BEFORE UPDATE ON cart_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
