-- ============================================================
-- 星月阁 · Cloudflare D1 数据库初始化 SQL
-- 在 Cloudflare Dashboard → D1 → 你的数据库 → Console 标签粘贴执行
-- ============================================================

-- 建表前先删旧表（第一次部署直接跳过这三行注释取消即可）
-- DROP TABLE IF EXISTS skus;
-- DROP TABLE IF EXISTS products;
-- DROP TABLE IF EXISTS orders;

-- ── 1. 商品主表 ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id            TEXT    PRIMARY KEY,
  name          TEXT    NOT NULL DEFAULT '',
  category      TEXT    NOT NULL DEFAULT '',
  sub_category  TEXT             DEFAULT '',
  main_image    TEXT             DEFAULT '',
  images        TEXT             DEFAULT '[]',
  description   TEXT             DEFAULT '',
  min_price     REAL    NOT NULL DEFAULT 0,
  max_price     REAL    NOT NULL DEFAULT 0,
  is_hot        INTEGER NOT NULL DEFAULT 0,
  is_new        INTEGER NOT NULL DEFAULT 0,
  sort_order    INTEGER NOT NULL DEFAULT 99,
  sales_count   INTEGER NOT NULL DEFAULT 0,
  created_at    INTEGER NOT NULL DEFAULT 0,
  updated_at    INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_products_category  ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_sort      ON products(sort_order);
CREATE INDEX IF NOT EXISTS idx_products_updated   ON products(updated_at DESC);

-- ── 2. SKU 规格表 ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS skus (
  id                  TEXT    PRIMARY KEY,
  product_id          TEXT    NOT NULL,
  spec_size           TEXT             DEFAULT '',
  spec_bracelet_size  TEXT             DEFAULT '',
  price               REAL    NOT NULL DEFAULT 0,
  original_price      REAL    NOT NULL DEFAULT 0,
  stock               INTEGER NOT NULL DEFAULT 0,
  sku_code            TEXT             DEFAULT '',
  created_at          INTEGER NOT NULL DEFAULT 0,
  updated_at          INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE INDEX IF NOT EXISTS idx_skus_product_id ON skus(product_id);

-- ── 3. 询价记录表（保留结构，页面已移除入口） ────────────────
CREATE TABLE IF NOT EXISTS orders (
  id             TEXT    PRIMARY KEY,
  order_no       TEXT    UNIQUE,
  buyer_name     TEXT             DEFAULT '',
  buyer_phone    TEXT             DEFAULT '',
  buyer_address  TEXT             DEFAULT '',
  items          TEXT             DEFAULT '[]',
  total_amount   REAL    NOT NULL DEFAULT 0,
  status         TEXT    NOT NULL DEFAULT 'pending',
  remark         TEXT             DEFAULT '',
  created_at     INTEGER NOT NULL DEFAULT 0,
  updated_at     INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);

-- ── 验证建表结果 ──────────────────────────────────────────────
-- 执行完后运行下面这行，看到 products / skus / orders 即成功：
-- SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;
