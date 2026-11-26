# Design Context — Kiyim Do‘koni (E-commerce)

## 1. Dizayn falsafasi va vizual yo‘nalish
Sayt dizayni **Minimalist Editorial & Modern Casual** uslubida quriladi. Asosiy tamoyil — interfeys kiyimlarning o‘zidan chalg‘itmasligi, aksincha, issiq neytral fon va toza geometriya orqali mahsulotlarni premium darajada ko‘rsatishi kerak. Ortiqcha bezaklar, og‘ir soyalar (`box-shadow`) va yorqin rangli tugmalardan voz kechiladi.

---

## 2. Ranglar tizimi (Color Tokens)
Issiq-neytral ranglar palitrasi:

| Token nomi | HEX qiymati | Qo‘llanilish sohasi |
| :--- | :--- | :--- |
| `--bg-primary` | `#ECE9E6` | Asosiy sahifa va footer foni (issiq och kulrang-bej) |
| `--bg-card` | `#DDD9D5` | Mahsulot rasmlari konteyneri foni |
| `--bg-banner` | `#D7C7B3` | Promo-bannerlar uchun issiq qum rangi |
| `--text-primary` | `#181818` | Sarlavhalar, brend nomi, asosiy narxlar |
| `--text-secondary` | `#6E6B68` | Kichik sarlavhalar, tavsiflar, ikkilamchi menyu linklari |
| `--border-subtle` | `#C8C3BE` | Footer ajratuvchi chizig‘i, nozik tugma ramkalari |
| `--accent-rating` | `#D49A6A` | Yulduzcha (reyting) belgilari |
| `--accent-white` | `#FFFFFF` | Banner ustidagi yirik matnlar va kontrast tugmalar |
| `--status-sale` | `#B84A39` | Chegirma (Sale) belgilari va xatolik holatlari |

---

## 3. Tipografiya tizimi
Sayt **o‘zbek (lotin)** va **rus (kirill)** tillarida ishlashi sababli, har ikkala alifboni mukammal qo‘llab-quvvatlaydigan geometrik sans-serif shriftlar tanlanadi:

- **Asosiy va sarlavha shrifti:** `Plus Jakarta Sans` yoki `Inter` (muqobil: `Montserrat` — kirill alifbosida yirik sarlavhalar uchun juda toza ko‘rinadi).
- **Katta sarlavhalar (Hero / Section Title):** `UPPERCASE`, `font-weight: 700–800`, zichroq `letter-spacing: -0.02em`.
- **Navigatsiya va kategoriyalar:** `13px–14px`, `font-weight: 500`, yengil harflar oralig‘i (`0.04em`).
- **Mahsulot nomi:** `14px–15px`, `font-weight: 500`, `color: var(--text-primary)`.
- **Narx:** `14px`, `font-weight: 600` (so‘m formatida: `450 000 so‘m`).

---

## 4. Layout, Grid va Spacing
- **Konteyner kengligi:** `max-width: 1440px`, yon chekinishlar (`padding-inline`) desktopda `48px`, mobil qurilmalarda `16px`.
- **Mahsulotlar setkasi (Product Grid):**
  - Desktop (`>= 1200px`): **4 ustun** (`grid-template-columns: repeat(4, 1fr)`), oraliq `24px`.
  - Planshet (`768px – 1199px`): **3 ustun** yoki **2 ustun**, oraliq `16px`.
  - Mobil (`< 768px`): **2 ustun**, oraliq `12px` (mobil ekranda kiyim do‘koni uchun eng yuqori konversiya beruvchi format).
- **Burchaklar (Border Radius):**
  - Mahsulot rasmi kartochkasi: `12px–16px`.
  - Tezkor savatcha tugmasi va kichik elementlar: `6px–8px`.
  - Promo-banner tugmasi: `0px` yoki `4px` (qat’iy geometrik ramka).

---

## 5. Asosiy UI komponentlar anatomiyasi

### 5.1. Header (Yuqori panel)
- **Chapda:** Minimalist brend logotipi (matnli wordmark).
- **Markazda:** Asosiy havolalar (`Bosh sahifa`, `Katalog`, `Kolleksiyalar`, `Filiallar`, `Aloqa`).
- **O‘ngda:** `UZ / RU` til almashtirgich, Qidiruv (lupa), Profil va Savatcha (ichida mahsulot soni ko‘rsatiladigan badge bilan) ikonkalari.

### 5.2. Kategoriya filtri (Horizontal Tabs)
- Sarlavha ostida markazlashgan, ramkasiz toza matnli tablar (`Barchasi`, `Yangi`, `Xit`, `Xudilar`, `Futbolkalar`, `Kurtkalar`, `Shimlar`, `Aksessuarlar`).
- Faol kategoriya ostidan ingichka chiziq (`border-bottom`) yoki to‘qroq rang bilan ajratiladi.
- 500+ mahsulot uchun tablar yonida **"Filtrlar"** tugmasi bo‘lib, bosilganda yon tomondan **Filter Drawer** (Jins, O‘lcham `S/M/L/XL`, Rang, Narx oralig‘i) ochiladi.

### 5.3. Mahsulot kartochkasi (Product Card)
- **Yuqori qism:** `3:4` yoki `4:5` nisbatdagi yumaloq burchakli rasm bloki. Sichqoncha olib borilganda (`hover`) kiyimning ikkinchi rakursdagi rasmi silliq almashadi.
- **Pastki qism (Chapda):** Mahsulot nomi, narxi, reyting yulduzchalari va **rang nuqtachalari (Color Swatches)** — foydalanuvchi kartochkadan chiqmasdan kiyimning boshqa ranglarini ko‘rishi mumkin.
- **Pastki qism (O‘ngda):** Nozik ramkali kvadrat **Quick Add (Savatchaga qo‘shish)** ikonka-tugmasi. Bosilganda o‘lcham tanlash mini-oynasi ochiladi.

### 5.4. Full-Width Editorial Banner
- Katalog bloklari orasida ekranni to‘liq egallovchi (`100% width`) katta kampaniya banneri: markazda yirik oq sarlavha, kichik tavsif va shaffof ramkali (`ghost button`) harakatga chaqiruvchi tugma.

### 5.5. Minimalist Footer
- 4 ustunli tuzilma:
  1. Brend nomi, qisqa shior va ijtimoiy tarmoq ikonkalari.
  2. `Do‘kon` (Kategoriyalar).
  3. `Kompaniya` (Biz haqimizda, Filiallar, Aloqa).
  4. `Yordam` (Yetkazib berish, Almashtirish, O‘lchamlar jadvali, FAQ).
- Pastki qismda ingichka chiziq bilan ajratilgan copyright va huquqiy sahifalar (`Privacy Policy`, `Terms & Conditions`).

---

## 6. UX va Mobil qoidalar
- **Mobile-First:** Trafikning asosiy qismi Instagram va Telegramdan telefondan kelishi sababli barcha tugmalar barmoq bilan bosishga qulay (kamida `44x44px`) bo‘lishi shart.
- **Ishonch elementlari:** Mahsulot ichki sahifasida aniq **O‘lchamlar jadvali (Size Guide)** modali, mato tarkibi va filialda mavjudligi ko‘rsatiladi.
- **Savatcha (Slide-over Cart Drawer):** Sahifani tark etmasdan o‘ng tomondan chiqadigan savatcha paneli xarid jarayonini tezlashtiradi.