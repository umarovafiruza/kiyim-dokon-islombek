import fs from 'node:fs';
import path from 'node:path';

const BOT_TOKEN =
  process.env.TELEGRAM_BOT_TOKEN || '9074556251:AAEpH6SvJOIVfw8TLy5pxO1dGStpMURD8ww';
const OWNER_USERNAME = 'RF_FEARLESS';
const OWNER_PHONE = '+998 90 964 94 91';
const SITE_URL = process.env.SITE_URL || 'https://kiyim-dokon-islombek.vercel.app';

const MAIN_KEYBOARD = {
  keyboard: [
    [{ text: '🛍️ Katalog' }, { text: '📊 Statistika' }],
    [{ text: '📦 Buyurtmalar' }, { text: 'ℹ️ Yordam' }]
  ],
  resize_keyboard: true
};

function loadJson(relativePath) {
  try {
    const fullPath = path.join(process.cwd(), relativePath);
    return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  } catch {
    return null;
  }
}

function formatPrice(amount) {
  if (typeof amount !== 'number') return '';
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so‘m`;
}

async function sendMessage(chatId, text, extra = {}) {
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
      ...extra
    })
  });
  return res.json();
}

function buildCatalogText() {
  const data = loadJson('data/mock-products.json');
  if (!data || !Array.isArray(data.products)) {
    return `🛍️ <b>Katalog</b>\n\nBarcha kiyimlarni saytimizda ko‘rishingiz mumkin:\n${SITE_URL}`;
  }

  const topProducts = data.products.slice(0, 8).map((p, idx) => {
    const price = formatPrice(p.discount_price || p.base_price);
    return `${idx + 1}. <b>${p.name_uz}</b> — ${price}`;
  });

  return (
    `🛍️ <b>ISLOMBEK ATELIER — Katalog</b>\n\n` +
    `${topProducts.join('\n')}\n\n` +
    `Jami mahsulotlar: <b>${data.products.length} ta</b>\n` +
    `🌐 To‘liq katalog: ${SITE_URL}`
  );
}

function buildStatsText() {
  const data = loadJson('data/mock-products.json');
  const branches = loadJson('data/branches.json');

  const products = data?.products || [];
  const categories = (data?.categories || []).filter((c) => c.id !== 'all');
  const totalStock = products.reduce((sum, p) => {
    const varSum = (p.variants || []).reduce((vAcc, v) => {
      return vAcc + (v.sizes || []).reduce((sAcc, s) => sAcc + (s.stock_qty || 0), 0);
    }, 0);
    return sum + varSum;
  }, 0);

  const branchCount = Array.isArray(branches) ? branches.length : 3;

  return (
    `📊 <b>Do‘kon statistikasi</b>\n\n` +
    `• Mahsulotlar soni: <b>${products.length} ta</b>\n` +
    `• Kategoriyalar: <b>${categories.length} ta</b>\n` +
    `• Ombordagi jami qoldiq: <b>${totalStock} dona</b>\n` +
    `• Filiallar soni: <b>${branchCount} ta</b>`
  );
}

function buildOrdersText() {
  return (
    `📦 <b>Buyurtmalar</b>\n\n` +
    `Sayt orqali tushgan barcha yangi buyurtmalar va to‘lov cheklari avtomatik ravishda ushbu botga yuboriladi.\n\n` +
    `🌐 Sayt: ${SITE_URL}`
  );
}

function buildHelpPayload() {
  return {
    text:
      `ℹ️ <b>Yordam va bog‘lanish</b>\n\n` +
      `Savollar, hamkorlik yoki buyurtmalar bo‘yicha do‘kon egasi bilan bog‘laning:\n\n` +
      `👤 <b>Owner:</b> @${OWNER_USERNAME}\n` +
      `🔗 <b>Telegram:</b> https://t.me/${OWNER_USERNAME}\n` +
      `📞 <b>Telefon:</b> <code>${OWNER_PHONE}</code>`,
    reply_markup: {
      inline_keyboard: [
        [{ text: `💬 @${OWNER_USERNAME} ga yozish`, url: `https://t.me/${OWNER_USERNAME}` }]
      ]
    }
  };
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, bot: '@islombekAdminKiyimbot' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const update = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const message = update?.message;

    if (!message || !message.chat?.id) {
      return res.status(200).json({ ok: true });
    }

    const chatId = message.chat.id;
    const rawText = (message.text || '').trim();
    const normalized = rawText.toLowerCase();

    if (normalized === '/start') {
      await sendMessage(
        chatId,
        `Assalomu alaykum! <b>ISLOMBEK ATELIER</b> rasmiy botiga xush kelibsiz.\n\nKerakli bo‘limni tanlang:`,
        { reply_markup: MAIN_KEYBOARD }
      );
    } else if (normalized.includes('katalog') || normalized === '/katalog') {
      await sendMessage(chatId, buildCatalogText(), { reply_markup: MAIN_KEYBOARD });
    } else if (normalized.includes('statistika') || normalized === '/statistika') {
      await sendMessage(chatId, buildStatsText(), { reply_markup: MAIN_KEYBOARD });
    } else if (normalized.includes('buyurtma') || normalized === '/buyurtmalar') {
      await sendMessage(chatId, buildOrdersText(), { reply_markup: MAIN_KEYBOARD });
    } else if (
      normalized.includes('yordam') ||
      normalized === '/help' ||
      normalized === '/yordam' ||
      normalized.includes('help')
    ) {
      const help = buildHelpPayload();
      await sendMessage(chatId, help.text, { reply_markup: help.reply_markup });
    } else {
      await sendMessage(
        chatId,
        `Quyidagi tugmalardan birini tanlang:`,
        { reply_markup: MAIN_KEYBOARD }
      );
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('[Telegram Webhook Error]', err);
    return res.status(200).json({ ok: true });
  }
}
