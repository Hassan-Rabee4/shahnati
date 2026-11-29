-- =====================================================================
-- شحنتي — مخطط قاعدة البيانات المقترح (PostgreSQL 16)
-- المبالغ بالهللة كأعداد صحيحة: 19.50 ر.س = 1950
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "citext";

-- ---------- الأنواع ----------
CREATE TYPE user_role       AS ENUM ('admin', 'merchant', 'merchant_staff', 'carrier');
CREATE TYPE store_platform  AS ENUM ('salla', 'zid', 'shopify', 'woocommerce', 'opencart', 'api');
CREATE TYPE order_status    AS ENUM ('pending', 'shipped', 'cancelled');
CREATE TYPE shipment_status AS ENUM ('created', 'picked_up', 'in_transit', 'out_for_delivery',
                                     'delivered', 'failed_attempt', 'returned', 'cancelled');
CREATE TYPE ledger_type     AS ENUM ('topup', 'shipment_charge', 'shipment_refund',
                                     'cod_collected', 'cod_payout', 'subscription', 'adjustment');

-- ---------- الباقات ----------
CREATE TABLE plans (
  id                  SERIAL PRIMARY KEY,
  code                TEXT UNIQUE NOT NULL,          -- free / pro / enterprise
  name_ar             TEXT NOT NULL,
  monthly_price       INTEGER NOT NULL DEFAULT 0,    -- بالهللة
  yearly_price        INTEGER,
  shipment_discount   INTEGER NOT NULL DEFAULT 0,    -- خصم على كل شحنة بالهللة
  max_stores          INTEGER NOT NULL DEFAULT 1,
  max_users           INTEGER NOT NULL DEFAULT 1,
  api_access          BOOLEAN NOT NULL DEFAULT FALSE
);

-- ---------- التجار ----------
CREATE TABLE merchants (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name             TEXT NOT NULL,
  cr_number        TEXT,                              -- السجل التجاري
  vat_number       TEXT,
  city             TEXT,
  pickup_address   JSONB,                             -- العنوان الوطني لاستلام المندوب
  plan_id          INTEGER NOT NULL REFERENCES plans(id),
  status           TEXT NOT NULL DEFAULT 'active',    -- active / suspended
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- شركات الشحن ----------
CREATE TABLE carriers (
  id               SERIAL PRIMARY KEY,
  code             TEXT UNIQUE NOT NULL,              -- smsa / aramex / jt / spl / naqel / redbox
  name_ar          TEXT NOT NULL,
  logo_url         TEXT,
  supports_cod     BOOLEAN NOT NULL DEFAULT FALSE,
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  api_credentials  BYTEA,                             -- مشفّرة
  default_margin   INTEGER NOT NULL DEFAULT 0         -- هامش المنصة الافتراضي بالهللة
);

-- ---------- المستخدمون ----------
CREATE TABLE users (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email          CITEXT UNIQUE NOT NULL,
  phone          TEXT,
  password_hash  TEXT NOT NULL,                       -- Argon2
  role           user_role NOT NULL,
  merchant_id    UUID REFERENCES merchants(id),
  carrier_id     INTEGER REFERENCES carriers(id),
  two_fa_secret  TEXT,
  last_login_at  TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK ((role IN ('merchant','merchant_staff') AND merchant_id IS NOT NULL)
      OR (role = 'carrier' AND carrier_id IS NOT NULL)
      OR  role = 'admin')
);

-- ---------- جداول الأسعار والمناطق ----------
CREATE TABLE zones (
  id         SERIAL PRIMARY KEY,
  carrier_id INTEGER NOT NULL REFERENCES carriers(id),
  name       TEXT NOT NULL,                           -- مثال: مدن رئيسية / مناطق بعيدة
  cities     TEXT[] NOT NULL
);

CREATE TABLE rate_cards (
  id              SERIAL PRIMARY KEY,
  carrier_id      INTEGER NOT NULL REFERENCES carriers(id),
  zone_id         INTEGER NOT NULL REFERENCES zones(id),
  base_price      INTEGER NOT NULL,                   -- أول كجم
  extra_kg_price  INTEGER NOT NULL,
  cod_fee         INTEGER NOT NULL DEFAULT 0,
  min_days        SMALLINT NOT NULL,
  max_days        SMALLINT NOT NULL,
  valid_from      DATE NOT NULL DEFAULT CURRENT_DATE,
  valid_to        DATE
);

-- هامش خاص لتاجر معيّن (يتجاوز الهامش الافتراضي)
CREATE TABLE merchant_margins (
  merchant_id  UUID REFERENCES merchants(id),
  carrier_id   INTEGER REFERENCES carriers(id),
  margin       INTEGER NOT NULL,
  PRIMARY KEY (merchant_id, carrier_id)
);

-- ---------- المتاجر المربوطة ----------
CREATE TABLE stores (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id      UUID NOT NULL REFERENCES merchants(id),
  platform         store_platform NOT NULL,
  external_id      TEXT NOT NULL,                     -- رقم المتجر في المنصة
  name             TEXT,
  access_token     BYTEA,                             -- مشفّر
  refresh_token    BYTEA,
  last_synced_at   TIMESTAMPTZ,
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (platform, external_id)
);

-- ---------- الطلبات ----------
CREATE TABLE orders (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id        UUID NOT NULL REFERENCES merchants(id),
  store_id           UUID REFERENCES stores(id),
  external_order_id  TEXT,
  customer_name      TEXT NOT NULL,
  customer_phone     TEXT NOT NULL,
  address            JSONB NOT NULL,                  -- المدينة، الحي، الشارع، العنوان المختصر
  city               TEXT NOT NULL,
  weight_grams       INTEGER NOT NULL,
  dimensions_cm      JSONB,                           -- {l, w, h}
  cod_amount         INTEGER NOT NULL DEFAULT 0,
  items              JSONB,
  status             order_status NOT NULL DEFAULT 'pending',
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (store_id, external_order_id)
);
CREATE INDEX ON orders (merchant_id, status, created_at DESC);

-- ---------- الشحنات ----------
CREATE TABLE shipments (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id      UUID NOT NULL REFERENCES merchants(id),
  order_id         UUID REFERENCES orders(id),
  carrier_id       INTEGER NOT NULL REFERENCES carriers(id),
  awb              TEXT UNIQUE,                       -- رقم التتبع لدى شركة الشحن
  public_code      TEXT UNIQUE NOT NULL,              -- رقم شحنتي العام SH...
  status           shipment_status NOT NULL DEFAULT 'created',
  -- تُحفظ الأسعار وقت الإصدار ولا تتغير لاحقاً
  cost             INTEGER NOT NULL,                  -- ما تدفعه شحنتي للشركة
  margin           INTEGER NOT NULL,                  -- ربح شحنتي
  price            INTEGER NOT NULL,                  -- ما يدفعه التاجر
  cod_amount       INTEGER NOT NULL DEFAULT 0,
  label_url        TEXT,
  idempotency_key  TEXT UNIQUE NOT NULL,
  is_return        BOOLEAN NOT NULL DEFAULT FALSE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  delivered_at     TIMESTAMPTZ,
  CHECK (price <= cost + margin)                     -- أقل من ذلك عند خصم الباقة
);
CREATE INDEX ON shipments (merchant_id, created_at DESC);
CREATE INDEX ON shipments (carrier_id, status);

CREATE TABLE tracking_events (
  id            BIGSERIAL PRIMARY KEY,
  shipment_id   UUID NOT NULL REFERENCES shipments(id),
  status        shipment_status NOT NULL,
  raw_status    TEXT,                                 -- الحالة كما أرسلتها الشركة
  location      TEXT,
  occurred_at   TIMESTAMPTZ NOT NULL,
  received_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON tracking_events (shipment_id, occurred_at);

CREATE TABLE returns (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  original_shipment_id UUID NOT NULL REFERENCES shipments(id),
  return_shipment_id   UUID REFERENCES shipments(id),
  reason               TEXT,
  status               TEXT NOT NULL DEFAULT 'requested',  -- requested / approved / picked_up / received
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- المحفظة: دفتر قيود لا يُعدّل ----------
CREATE TABLE wallets (
  merchant_id  UUID PRIMARY KEY REFERENCES merchants(id),
  balance      INTEGER NOT NULL DEFAULT 0              -- يُحدّث داخل نفس المعاملة مع القيد
);

CREATE TABLE ledger_entries (
  id            BIGSERIAL PRIMARY KEY,
  merchant_id   UUID NOT NULL REFERENCES merchants(id),
  type          ledger_type NOT NULL,
  amount        INTEGER NOT NULL,                      -- موجب = إضافة، سالب = خصم
  balance_after INTEGER NOT NULL,
  shipment_id   UUID REFERENCES shipments(id),
  reference     TEXT,                                  -- رقم عملية الدفع أو التحويل
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON ledger_entries (merchant_id, created_at DESC);

-- ---------- سجل التدقيق ----------
CREATE TABLE audit_logs (
  id          BIGSERIAL PRIMARY KEY,
  user_id     UUID REFERENCES users(id),
  action      TEXT NOT NULL,                           -- margin.update / wallet.adjust ...
  entity      TEXT NOT NULL,
  entity_id   TEXT,
  before      JSONB,
  after       JSONB,
  ip          INET,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- بيانات أولية ----------
INSERT INTO plans (code, name_ar, monthly_price, yearly_price, shipment_discount, max_stores, max_users, api_access) VALUES
  ('free',       'مجاني',   0,     NULL,   0,   1,  1,  FALSE),
  ('pro',        'احترافي', 9900,  99000,  100, 5,  5,  FALSE),
  ('enterprise', 'مؤسسات',  0,     NULL,   0,   99, 50, TRUE);
