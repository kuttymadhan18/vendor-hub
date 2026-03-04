-- ============================================================
-- DECHTA SELLER HUB - PostgreSQL Schema
-- Compatible with PostgreSQL 13+ (no extensions needed)
-- gen_random_uuid() is built-in — no uuid-ossp required
-- Run this entire file in pgAdmin Query Tool → Execute
-- ============================================================

-- VENDORS
CREATE TABLE IF NOT EXISTS vendors (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_name      VARCHAR(255) NOT NULL,
  shop_name       VARCHAR(255) NOT NULL,
  email           VARCHAR(255) UNIQUE NOT NULL,
  phone           VARCHAR(20)  UNIQUE NOT NULL,
  gst_number      VARCHAR(20),
  location        VARCHAR(255),
  area            VARCHAR(255),
  bank_account_no VARCHAR(50),
  ifsc_code       VARCHAR(20),
  bank_name       VARCHAR(255),
  is_active       BOOLEAN DEFAULT TRUE,
  self_delivery   BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- VENDOR AUTH (OTP-based login)
CREATE TABLE IF NOT EXISTS vendor_auth (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id     UUID REFERENCES vendors(id) ON DELETE CASCADE,
  phone         VARCHAR(20) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL DEFAULT '',
  otp           VARCHAR(10),
  otp_expires   TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- PRODUCTS
CREATE TABLE IF NOT EXISTS products (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id             UUID REFERENCES vendors(id) ON DELETE CASCADE,
  brand                 VARCHAR(255),
  name                  VARCHAR(255) NOT NULL,
  description           TEXT,
  measurements          VARCHAR(255),
  category              VARCHAR(100),
  mrp                   NUMERIC(12,2),
  selling_price         NUMERIC(12,2),
  stock_quantity        INTEGER DEFAULT 0,
  unit                  VARCHAR(50) DEFAULT 'pcs',
  images                TEXT[],
  hsn_code              VARCHAR(50),
  gst_percent           NUMERIC(5,2) DEFAULT 18,
  is_bulk               BOOLEAN DEFAULT FALSE,
  bulk_discount_percent NUMERIC(5,2) DEFAULT 0,
  length_cm             NUMERIC(10,2),
  width_cm              NUMERIC(10,2),
  height_cm             NUMERIC(10,2),
  weight_kg             NUMERIC(10,2),
  predicted_vehicle_type VARCHAR(100),
  is_active             BOOLEAN DEFAULT TRUE,
  is_boosted            BOOLEAN DEFAULT FALSE,
  status                VARCHAR(50) DEFAULT 'pending',
  reject_reason         TEXT,
  rating                INTEGER DEFAULT 5,
  self_delivery         BOOLEAN DEFAULT FALSE,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

-- ORDERS
CREATE TABLE IF NOT EXISTS orders (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id      UUID REFERENCES vendors(id) ON DELETE CASCADE,
  product_name   VARCHAR(255) NOT NULL,
  quantity       INTEGER DEFAULT 1,
  total_amount   NUMERIC(12,2) NOT NULL,
  customer_name  VARCHAR(255),
  customer_phone VARCHAR(20),
  order_date     DATE DEFAULT CURRENT_DATE,
  status         VARCHAR(50) DEFAULT 'Pending',
  order_type     VARCHAR(50) DEFAULT 'Online',
  is_bulk        BOOLEAN DEFAULT FALSE,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- INVOICES
CREATE TABLE IF NOT EXISTS invoices (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id        UUID REFERENCES vendors(id) ON DELETE CASCADE,
  order_id         UUID REFERENCES orders(id) ON DELETE SET NULL,
  invoice_number   VARCHAR(100) UNIQUE NOT NULL,
  invoice_date     DATE DEFAULT CURRENT_DATE,
  customer_name    VARCHAR(255),
  customer_phone   VARCHAR(20),
  customer_gst     VARCHAR(20),
  customer_address TEXT,
  items            JSONB NOT NULL,
  subtotal         NUMERIC(12,2) NOT NULL,
  tax_amount       NUMERIC(12,2) NOT NULL,
  total_amount     NUMERIC(12,2) NOT NULL,
  tax_rate         NUMERIC(5,2) DEFAULT 18,
  status           VARCHAR(50) DEFAULT 'Generated',
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- SETTLEMENTS
CREATE TABLE IF NOT EXISTS settlements (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id   UUID REFERENCES vendors(id) ON DELETE CASCADE,
  amount      NUMERIC(12,2) NOT NULL,
  txn_id      VARCHAR(100) UNIQUE NOT NULL,
  settle_date DATE DEFAULT CURRENT_DATE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- TICKETS
CREATE TABLE IF NOT EXISTS tickets (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id  UUID REFERENCES vendors(id) ON DELETE CASCADE,
  shop_name  VARCHAR(255),
  subject    VARCHAR(255),
  message    TEXT NOT NULL,
  status     VARCHAR(50) DEFAULT 'Open',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_products_vendor ON products(vendor_id);
CREATE INDEX IF NOT EXISTS idx_orders_vendor   ON orders(vendor_id);
CREATE INDEX IF NOT EXISTS idx_invoices_vendor ON invoices(vendor_id);
CREATE INDEX IF NOT EXISTS idx_orders_date     ON orders(order_date);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);

-- AUTO-UPDATE updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_vendors_updated  ON vendors;
DROP TRIGGER IF EXISTS trg_products_updated ON products;
DROP TRIGGER IF EXISTS trg_orders_updated   ON orders;

CREATE TRIGGER trg_vendors_updated
  BEFORE UPDATE ON vendors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_products_updated
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_orders_updated
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
