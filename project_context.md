# Project Context — Kiyim Do‘koni Internet Platformasi

## 1. Loyiha haqida umumiy ma’lumot
- **Loyiha turi:** To‘laqonli kiyim-kechak internet-do‘koni (E-commerce web platform).
- **Assortiment:** **500+ turdagi** aralash kiyimlar (erkaklar, ayollar, mavsumiy, streetwear va casual). Har bir mahsulot bir nechta **rang** va **o‘lcham (`S`, `M`, `L`, `XL` va b.)** variantlariga hamda tayyor sifatli rasmlarga ega.
- **Tillar:** O‘zbek tili (`UZ`) va Rus tili (`RU`).
- **Oflayn mavjudlik:** Do‘konning oflayn filiallari mavjud (saytda manzillar, ish vaqti va xarita ko‘rsatiladi).

---

## 2. Foydalanuvchi rollari va funksional talablar

### 2.1. Mijoz qismi (User Side)
- **Bosh sahifa:** Mavsumiy/aksiyali bannerlar, tezkor kategoriya tablari, yangi va xit mahsulotlar vitrinasi, editorial promo-banner, filiallar haqida qisqa blok.
- **Katalog va Qidiruv:** 500+ mahsulot ichidan jonli qidiruv (nomi yoki artikuli bo‘yicha), ko‘p parametrli filtrlash (kategoriya, jins, rang, o‘lcham, narx oralig‘i) va saralash (yangi, arzon->qimmat, qimmat->arzon).
- **Mahsulot sahifasi (PDP):** Rasmlar galereyasi (zoom bilan), rang va o‘lcham tanlash (tugagan o‘lchamlar faolsiz holatda), o‘lchamlar jadvali, batafsil tavsif, "O‘xshash mahsulotlar" bloki.
- **Gibrid Savatcha va Checkout (Ikki xil buyurtma oqimi):**
  1. **Onlayn to‘lov:** Mijoz ism, telefon va yetkazib berish manzilini (yoki filialdan olib ketish — *samovivoz*) tanlab, **Click** yoki **Payme** orqali darhol to‘lov qiladi.
  2. **Telegram orqali buyurtma:** Mijoz *"Telegram orqali buyurtma berish"* tugmasini bosganda, savatchadagi barcha mahsulotlar (nomi, rangi, o‘lchami, soni, jami narxi va mijoz telefoni) avtomatik shakllanib, do‘konning **Telegram botiga / menejeriga** yuboriladi.
- **Filiallar sahifasi:** Har bir filialning manzili, ish vaqti, telefon raqami va interaktiv Yandex/Google xarita.

### 2.2. Boshqaruv qismi (Admin Panel)
- **Mahsulotlar CRUD:** Yangi kiyim qo‘shish, tahrirlash, o‘chirish (UZ va RU tillarida).
- **Variantlar va Ombor (Stock Management):** Har bir mahsulotning konkret `Rang + O‘lcham` juftligi uchun alohida soni (qoldig‘i) va rasmlarini boshqarish.
- **Buyurtmalar boshqaruvi:** Sayt va Telegram orqali tushgan buyurtmalar ro‘yxati, to‘lov holati (*To‘langan / Kutilmoqda*) va buyurtma statusini o‘zgartirish (*Yangi -> Tasdiqlangan -> Yo‘lda -> Yetkazildi / Bekor qilindi*).
- **Kontent boshqaruvi:** Kategoriyalar, bosh sahifa bannerlari va filiallar ma’lumotlarini yangilash.

---

## 3. Ma’lumotlar bazasi modeli (Core Entities)
500+ mahsulot va variantlar to‘g‘ri ishlashi uchun ma’lumotlar bazasi quyidagi asosiy jadvallarga tayanadi:

- **`categories`**: `id`, `slug`, `name_uz`, `name_ru`, `parent_id`
- **`products`**: `id`, `sku` (artikul), `slug`, `category_id`, `name_uz`, `name_ru`, `description_uz`, `description_ru`, `base_price`, `discount_price`, `is_active`, `created_at`
- **`product_variants`**: `id`, `product_id`, `color_name_uz`, `color_name_ru`, `color_hex`, `size` (`S`, `M`, `L`, `XL`), `stock_qty`, `images` (rasmlar massivi)
- **`orders`**: `id`, `order_number`, `customer_name`, `customer_phone`, `delivery_type` (`delivery` | `pickup`), `address`, `payment_method` (`click` | `payme` | `telegram`), `payment_status`, `order_status`, `total_amount`, `created_at`
- **`order_items`**: `id`, `order_id`, `variant_id`, `quantity`, `unit_price`
- **`branches`**: `id`, `name_uz`, `name_ru`, `address_uz`, `address_ru`, `phone`, `working_hours`, `lat`, `lng`

---

## 4. Tavsiya etilgan Texnik Stek
- **Frontend:** HTML5, CSS3 (Tailwind CSS) + JavaScript (bosqichma-bosqich **React** yoki **Next.js** ga o‘tish — SEO va tezkorlik uchun Next.js ideal).
- **Backend & Ma’lumotlar bazasi:** **Supabase** (PostgreSQL + Auth + Storage) yoki **Node.js (Express) + PostgreSQL**.
- **Rasmlar optimizatsiyasi:** Barcha kiyim rasmlarini `.webp` formatiga o‘tkazish va `loading="lazy"` ishlatish (500+ mahsulotda sayt tezligi uchun hal qiluvchi omil).
- **Integratsiyalar:** Telegram Bot API (buyurtma xabarnomalari uchun), Click Merchant API va Payme Checkout API.