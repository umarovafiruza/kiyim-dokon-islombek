# V1 Plan — Loyihani Yaratish Rejasi

Ushbu reja loyihani noldan ishlaydigan **V1 (Minimal Viable Product — to‘liq ishga tushirishga tayyor birinchi versiya)** holatigacha 6 ta mantiqiy bosqichda qurishni ko‘zda tutadi. Har bir bosqich mustaqil natija beradi.

---

## 1-bosqich: Poydevor va Dizayn Tizimi (Design System Setup)
**Maqsad:** Kod yozish muhitini tayyorlash va `design-context.md` dagi barcha vizual qoidalarni kodga o‘tkazish.

- [x] Loyiha papkalar tuzilmasini yaratish (`assets`, `components`, `pages`, `styles`, `data`).
- [x] CSS o‘zgaruvchilarni (`--bg-primary`, `--text-primary`, shriftlar, radiuslar) sozlash.
- [x] Asosiy qayta ishlatiluvchi UI komponentlarni yig‘ish: `Button`, `ProductCard`, `Badge`, `Modal`, `Drawer`.
- [x] 10–15 ta namunaviy kiyimdan iborat `mock-products.json` faylini (rang, o‘lcham, UZ/RU matnlar bilan) tayyorlash.

**Natija:** Tayyor UI-kit va test ma’lumotlari (Muvaffaqiyatli yakunlandi ✅).

---

## 2-bosqich: Mijoz sahifalari maketi (Static Frontend & Responsive)
**Maqsad:** Referens dizaynini kompyuter va telefon ekranlarida 100% moslashuvchan (responsive) qilib yig‘ish.

- [x] **Header va Footer** ni yasash (mobil menyu — burger menu bilan birga).
- [x] **Bosh sahifa:** Sarlavha, kategoriya tablari, 4 ustunli mahsulotlar setkasi va katta editorial promo-banner.
- [x] **Mahsulot ichki sahifasi (PDP):** Rasmlar galereyasi, rang/o‘lcham tanlash tugmalari, o‘lchamlar jadvali.
- [x] **Filiallar sahifasi:** Do‘kon manzillari kartochkalari va xarita joylashuvi.

**Natija:** Barcha asosiy sahifalari chiroyli ko‘rinadigan, mobilga moslashgan vizual prototip (Muvaffaqiyatli yakunlandi ✅).

---

## 3-bosqich: Interaktivlik va Savatcha Mantiqi (Client-Side Logic)
**Maqsad:** Saytni "jonlantirish" — foydalanuvchi amallariga real vaqtda javob berish.

- [x] Kategoriyalar bo‘yicha filtrlash, qidiruv va narx/o‘lcham/rang filtri (`Filter Drawer`) mantiqini yozish.
- [x] Mahsulot kartochkasida rang almashtirish (`Color Swatches`) va `Quick Add` funksiyasini ishga tushirish.
- [x] **Savatcha (Cart Drawer):** Mahsulot qo‘shish, sonini oshirish/kamaytirish, o‘chirish, jami summani hisoblash va ma’lumotni `localStorage` da saqlash.
- [x] **UZ / RU til almashtirish** tizimini (i18n lug‘at fayllari orqali) ulash.

**Natija:** Mock ma’lumotlar bilan to‘liq ishlaydigan interaktiv do‘kon (Muvaffaqiyatli yakunlandi ✅).

---

## 4-bosqich: Ma’lumotlar bazasi va Admin Panel (Backend & CMS)
**Maqsad:** 500+ mahsulotni statik JSON dan haqiqiy ma’lumotlar bazasiga ko‘chirish va boshqaruv tizimini yaratish.

- [x] Ma’lumotlar bazasida jadvallarni (`products`, `product_variants`, `categories`, `orders`, `branches`) yaratish.
- [x] Frontendni API orqali haqiqiy bazaga ulash (sahifalash — *Pagination* yoki *Load More* bilan).
- [x] Himoyalangan **Admin Login** sahifasini yaratish.
- [x] Admin panelda mahsulot va uning rang/o‘lcham variantlarini qo‘shish, tahrirlash, rasm yuklash (WebP ga siqib) hamda ombor qoldig‘ini o‘zgartirish imkoniyatini qurish.

**Natija:** Do‘kon menejeri mustaqil ravishda 500+ mahsulotni kirita oladigan dinamik tizim (Muvaffaqiyatli yakunlandi).

---

## 5-bosqich: Gibrid Checkout (Telegram Bot + Click / Payme)
**Maqsad:** Haqiqiy buyurtmalarni qabul qilish va to‘lov tizimlarini ulash.

- [x] **Checkout sahifasi:** Mijoz ma’lumotlari, yetkazib berish yoki filialdan olib ketish tanlovi.
- [x] **Telegram Bot integratsiyasi:** Buyurtma yaratilganda menejer guruhiga/botiga formatlangan chek (mahsulotlar, rang/o‘lcham, telefon, manzil) yuborish va to‘g‘ridan-to‘g‘ri chat havolasi.
- [x] **Click va Payme integratsiyasi:** To‘lov havolasini yaratish, rasmiy shlyuz simulyatori va webhook orqali to‘lov muvaffaqiyatli o‘tganini tasdiqlash hamda bazada `payment_status` ni yangilash.
- [x] Buyurtma yakunlanganda ombordagi (`stock_qty`) sonni avtomatik kamaytirish.

**Natija:** Mijozlar Click/Payme orqali to‘lab yoki Telegram orqali qulay buyurtma bera oladigan to‘liq gibrid to‘lov tizimi (Muvaffaqiyatli yakunlandi).

---

## 6-bosqich: Optimizatsiya, Testlash va Ishga Tushirish (Launch)
**Maqsad:** Saytni real trafik va xaridorlar uchun barqaror holatga keltirish.

- [x] Tezlikni tekshirish (Google PageSpeed Insights / Lighthouse): rasmlarni WebP va lazy-load qilish, ortiqcha skriptlarni tozalash.
- [x] Asosiy SEO sozlamalari (meta teglar, OpenGraph — Telegram/Instagramda link ulashilganda chiroyli ko‘rinishi uchun, robots.txt, sitemap.xml, manifest.json).
- [x] Haqiqiy telefonlarda (iOS Safari va Android Chrome) to‘liq xarid zanjirini sinovdan o‘tkazish (Safe-area inset, 16px input zoom prevention, 28 ta avtomatlashtirilgan test).
- [x] Domen ulash, SSL sertifikatni yoqish va serverga (Vercel / VPS / Nginx) joylash uchun to‘liq konfiguratsiyalar (`vercel.json`, `nginx.conf`, `DEPLOYMENT.md`).

**Natija:** Ishga tushishga 100% tayyor, to‘liq sinovdan o‘tgan professional V1 kiyim do‘koni (Muvaffaqiyatli yakunlandi).