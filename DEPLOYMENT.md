# ISLOMBEK ATELIER — Ishga Tushirish va Serverga Joylash Qo‘llanmasi (Launch Guide)

Ushbu hujjat loyihani ishlab chiqish muhitidan real serverga (Vercel, Netlify yoki Linux VPS) joylash va domen ulash bo‘yicha to‘liq qo‘llanma hisoblanadi.

---

## 1. Talablar va Tayyorgarlik

- Node.js: v18+ yoki v20+
- Paket menejeri: npm yoki pnpm
- Domen: Masalan, `islombek-atelier.uz`
- SSL Sertifikat: Let's Encrypt (bepul) yoki Cloudflare

Loyihani sinovdan o‘tkazish:
```bash
# Avtomatlashtirilgan testlarni ishga tushirish (28 ta test)
npm test

# Ishlab chiqarish buildini yaratish
npm run build
```

Natijada `dist/` papkasida to‘liq optimizatsiya qilingan, WebP rasmlar va siqilgan JS/CSS fayllari shakllanadi.

---

## 2. Variant A: Vercel orqali bir tugma bilan joylash (Tavsiya etiladi)

1. Loyihani GitHub / GitLab profilingizga yuklang:
```bash
git init
git add .
git commit -m "feat: complete v1 release for islombek atelier"
git branch -M main
git remote add origin https://github.com/USERNAME/islombek-atelier.git
git push -u origin main
```

2. [Vercel Dashboard](https://vercel.com) ga kiring va "Add New Project" tugmasini bosing.
3. GitHub omborini tanlang.
4. Build va Output sozlamalari avtomatik `vercel.json` orqali aniqlanadi:
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. "Deploy" tugmasini bosing.
6. **Domen ulash:** Vercel sozlamalarida (`Settings -> Domains`) o‘z domeningizni (`islombek-atelier.uz`) kiriting va DNS A/CNAME yozuvlarini yo‘naltiring. SSL avtomatik tarzda yoqiladi.

---

## 3. Variant B: Linux VPS (Ubuntu 22.04 / 24.04 + Nginx + Certbot)

### 3.1. Serverni tayyorlash
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx certbot python3-certbot-nginx nodejs npm
```

### 3.2. Loyihani serverga ko‘chirish va yig‘ish
```bash
sudo mkdir -p /var/www/islombek-atelier
sudo chown -R $USER:$USER /var/www/islombek-atelier

cd /var/www/islombek-atelier
# Git orqali klonlash yoki fayllarni yuklash
git clone https://github.com/USERNAME/islombek-atelier.git .

npm install
npm run build
```

### 3.3. Nginx sozlamalari
Loyihadagi `nginx.conf` faylini Nginx konfiguratsiyasiga ko‘chiring:
```bash
sudo cp nginx.conf /etc/nginx/sites-available/islombek-atelier.conf
sudo ln -s /etc/nginx/sites-available/islombek-atelier.conf /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 3.4. Bepul SSL (HTTPS) yoqish
```bash
sudo certbot --nginx -d islombek-atelier.uz -d www.islombek-atelier.uz
```

---

## 4. Tashqi Xizmatlar Sozlamalari

### 4.1. Telegram Bot va Chek Yuborish (Ulandi)
Fayl: `src/telegramService.js`
- Bot: `@islombekAdminKiyimbot`
- Token: `9074556251:AAEpH6SvJOIVfw8TLy5pxO1dGStpMURD8ww`
- Admin Chat ID: `8799756839` (Har bir yangi buyurtma va to‘lov cheki to‘g‘ridan-to‘g‘ri ushbu chatga avtomatik yetkaziladi).

### 4.2. Click va Payme To‘lov Tizimlari
Fayl: `src/paymentService.js`
- Click: Merchant ID, Service ID va Secret Key larni Click Merchant kabinetidan oling.
- Payme: Merchant ID va Test/Production kalitlarni Paycom kabinetidan oling.

---

## 5. Xavfsizlik va Doimiy Nazorat

1. **Admin hisobi:** Dastlabki admin hisobi `admin` / `admin2026`. Real ishga tushirishda `src/adminAuth.js` dagi parolni yangilash tavsiya etiladi.
2. **Kesh tozalash:** Yangi versiya chiqqanda mijozlarda brauzer keshini avtomatik yangilash uchun Vite avtomatik fayl nomlariga hash qo‘shadi (`index-[hash].js`), shuning uchun kesh to‘qnashuvi yuz bermaydi.
