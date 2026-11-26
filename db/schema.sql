-- ============================================================================
-- PostgreSQL / Supabase Database Schema
-- Kiyim Do‘koni Internet Platformasi (500+ mahsulotlar uchun arxitektura)
-- ============================================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(64) PRIMARY KEY,
    slug VARCHAR(64) NOT NULL UNIQUE,
    name_uz VARCHAR(255) NOT NULL,
    name_ru VARCHAR(255) NOT NULL,
    parent_id VARCHAR(64) REFERENCES categories(id) ON DELETE SET NULL,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(64) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    sku VARCHAR(64) NOT NULL UNIQUE,
    slug VARCHAR(255) NOT NULL UNIQUE,
    category_id VARCHAR(64) NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    gender VARCHAR(16) NOT NULL DEFAULT 'unisex' CHECK (gender IN ('men', 'women', 'unisex')),
    name_uz VARCHAR(255) NOT NULL,
    name_ru VARCHAR(255) NOT NULL,
    description_uz TEXT,
    description_ru TEXT,
    base_price NUMERIC(12, 2) NOT NULL CHECK (base_price >= 0),
    discount_price NUMERIC(12, 2) CHECK (discount_price IS NULL OR discount_price >= 0),
    rating NUMERIC(2, 1) DEFAULT 5.0,
    review_count INT DEFAULT 0,
    badge VARCHAR(32) DEFAULT NULL, -- 'sale', 'new', 'hot'
    is_new BOOLEAN DEFAULT TRUE,
    is_bestseller BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. PRODUCT VARIANTS (RANG VA O'LCHAM BO'YICHA OMBOR QOLDIG'I)
CREATE TABLE IF NOT EXISTS product_variants (
    id VARCHAR(64) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    product_id VARCHAR(64) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    color_name_uz VARCHAR(64) NOT NULL,
    color_name_ru VARCHAR(64) NOT NULL,
    color_hex VARCHAR(16) NOT NULL,
    size VARCHAR(16) NOT NULL, -- 'XS', 'S', 'M', 'L', 'XL', '2XL', 'ONE SIZE'
    stock_qty INT NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
    images TEXT[] DEFAULT '{}', -- Array of image URLs
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_product_color_size UNIQUE (product_id, color_name_uz, size)
);

-- 4. BRANCHES TABLE (OFLAYN FILIALLAR)
CREATE TABLE IF NOT EXISTS branches (
    id VARCHAR(64) PRIMARY KEY,
    name_uz VARCHAR(255) NOT NULL,
    name_ru VARCHAR(255) NOT NULL,
    address_uz VARCHAR(255) NOT NULL,
    address_ru VARCHAR(255) NOT NULL,
    landmark_uz VARCHAR(255),
    landmark_ru VARCHAR(255),
    phone VARCHAR(32) NOT NULL,
    working_hours VARCHAR(128) NOT NULL,
    working_hours_ru VARCHAR(128) NOT NULL,
    lat NUMERIC(9, 6) NOT NULL,
    lng NUMERIC(9, 6) NOT NULL,
    map_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. ORDERS TABLE (BUYURTMALAR)
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(64) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    order_number VARCHAR(32) NOT NULL UNIQUE,
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(32) NOT NULL,
    delivery_type VARCHAR(16) NOT NULL CHECK (delivery_type IN ('delivery', 'pickup')),
    branch_id VARCHAR(64) REFERENCES branches(id) ON DELETE SET NULL,
    address TEXT,
    payment_method VARCHAR(16) NOT NULL CHECK (payment_method IN ('click', 'payme', 'telegram', 'cash')),
    payment_status VARCHAR(16) NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed')),
    order_status VARCHAR(32) NOT NULL DEFAULT 'new' CHECK (order_status IN ('new', 'confirmed', 'shipping', 'delivered', 'cancelled')),
    total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. ORDER ITEMS TABLE (BUYURTMA ELEMENTLARI)
CREATE TABLE IF NOT EXISTS order_items (
    id VARCHAR(64) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    order_id VARCHAR(64) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id VARCHAR(64) REFERENCES products(id) ON DELETE SET NULL,
    variant_id VARCHAR(64) REFERENCES product_variants(id) ON DELETE SET NULL,
    product_name VARCHAR(255) NOT NULL,
    color_name VARCHAR(64) NOT NULL,
    size VARCHAR(16) NOT NULL,
    quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0)
);

-- 7. ADMIN USERS TABLE (XODIMLAR VA ADMINLAR)
CREATE TABLE IF NOT EXISTS admin_users (
    id VARCHAR(64) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    username VARCHAR(64) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'manager' CHECK (role IN ('superadmin', 'admin', 'manager')),
    full_name VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- INDEXES FOR 500+ PRODUCTS HIGH PERFORMANCE
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_gender ON products(gender);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_price ON products(base_price, discount_price);
CREATE INDEX IF NOT EXISTS idx_variants_product ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_variants_size ON product_variants(size);
CREATE INDEX IF NOT EXISTS idx_variants_stock ON product_variants(stock_qty);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(order_status, payment_status);
CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders(customer_phone);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES FOR SUPABASE
-- ============================================================================
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Public can read active catalog and branches
CREATE POLICY "Public categories are viewable by everyone" ON categories FOR SELECT USING (true);
CREATE POLICY "Public active products are viewable by everyone" ON products FOR SELECT USING (is_active = true);
CREATE POLICY "Public variants are viewable by everyone" ON product_variants FOR SELECT USING (true);
CREATE POLICY "Public branches are viewable by everyone" ON branches FOR SELECT USING (true);

-- Anyone can create an order (Checkout)
CREATE POLICY "Public can insert orders" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can insert order items" ON order_items FOR INSERT WITH CHECK (true);
