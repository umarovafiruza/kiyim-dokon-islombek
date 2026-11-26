import { formatPrice } from '../components/ProductCard.js';
import { dbService } from './dbService.js';

/**
 * Telegram Integration Service
 * Formats orders, sends via Telegram Bot API or opens Telegram direct chat link
 */

// Default bot & manager config (connected to @islombekAdminKiyimbot)
export const TELEGRAM_CONFIG = {
  BOT_TOKEN: '9074556251:AAEpH6SvJOIVfw8TLy5pxO1dGStpMURD8ww',
  CHAT_ID: '8799756839',
  MANAGER_USERNAME: 'islombekAdminKiyimbot'
};

/**
 * Format order into a clean text receipt (WITHOUT default emojis)
 * @param {Object} order
 * @param {'uz' | 'ru'} [lang='uz']
 * @returns {string}
 */
export function formatOrderReceipt(order, lang = 'uz') {
  const isUz = lang === 'uz';
  const header = isUz
    ? `ISLOMBEK ATELIER — Yangi Buyurtma #${order.order_number}`
    : `ISLOMBEK ATELIER — Новый Заказ #${order.order_number}`;

  const customerLabel = isUz ? 'Mijoz' : 'Клиент';
  const phoneLabel = isUz ? 'Telefon' : 'Телефон';
  const deliveryLabel = isUz ? 'Yetkazib berish' : 'Доставка';
  const addressLabel = isUz ? 'Manzil / Filial' : 'Адрес / Филиал';
  const paymentLabel = isUz ? 'To‘lov usuli' : 'Способ оплаты';
  const paymentStatusLabel = isUz ? 'To‘lov holati' : 'Статус оплаты';
  const itemsHeader = isUz ? 'Buyurtma tarkibi:' : 'Состав заказа:';
  const subtotalLabel = isUz ? 'Oraliq summa' : 'Подытог';
  const deliveryFeeLabel = isUz ? 'Yetkazib berish narxi' : 'Стоимость доставки';
  const totalLabel = isUz ? 'JAMI TO‘LOV' : 'ИТОГО К ОПЛАТЕ';

  const deliveryTypeTxt = order.delivery_type === 'delivery'
    ? (isUz ? 'Kuryer orqali eshikkacha' : 'Курьерская доставка до двери')
    : (isUz ? 'Filialdan olib ketish (Samovivoz)' : 'Самовывоз из филиала');

  const paymentMethodTxt = {
    click: 'Click Up / Merchant',
    payme: 'Payme Checkout',
    telegram: isUz ? 'Telegram orqali' : 'Через Telegram',
    cash: isUz ? 'Qabul qilinganda to‘lash' : 'При получении'
  }[order.payment_method] || order.payment_method;

  const paymentStatusTxt = order.payment_status === 'paid'
    ? (isUz ? 'To‘langan' : 'Оплачено')
    : (isUz ? 'Kutilmoqda' : 'В ожидании оплаты');

  let itemsText = '';
  if (Array.isArray(order.items)) {
    itemsText = order.items.map((item, idx) => {
      let name = item.product_name || item.name;
      if (!name && (item.product_id || item.productId)) {
        const prod = dbService.getProductById(item.product_id || item.productId);
        if (prod) {
          name = isUz ? prod.name_uz : prod.name_ru;
        }
      }
      name = name || 'Kiyim';
      const color = item.color_name || '';
      const size = item.size || '';
      const qty = item.quantity || 1;
      const price = formatPrice((item.unit_price || item.price || 0) * qty, lang);
      const colorSize = [color, size].filter(Boolean).join(', ');
      return `${idx + 1}. ${name} ${colorSize ? `(${colorSize})` : ''} x ${qty} = ${price}`;
    }).join('\n');
  }

  const deliveryFee = order.delivery_fee > 0
    ? formatPrice(order.delivery_fee, lang)
    : (isUz ? 'Bepul' : 'Бесплатно');

  return `
${header}
---------------------------------
${customerLabel}: ${order.customer_name}
${phoneLabel}: ${order.customer_phone}
${deliveryLabel}: ${deliveryTypeTxt}
${addressLabel}: ${order.address || '-'}
${paymentLabel}: ${paymentMethodTxt}
${paymentStatusLabel}: ${paymentStatusTxt}
${order.notes ? `Izoh: ${order.notes}` : ''}

${itemsHeader}
${itemsText}
---------------------------------
${subtotalLabel}: ${formatPrice(order.subtotal || order.total_amount, lang)}
${deliveryFeeLabel}: ${deliveryFee}
${totalLabel}: ${formatPrice(order.total_amount, lang)}
  `.trim();
}

/**
 * Generate Telegram Direct Link for customer to send receipt to manager/bot
 * @param {Object} order
 * @param {'uz' | 'ru'} [lang='uz']
 * @param {string} [username]
 * @returns {string}
 */
export function getTelegramShareUrl(order, lang = 'uz', username = TELEGRAM_CONFIG.MANAGER_USERNAME) {
  const receipt = formatOrderReceipt(order, lang);
  return `https://t.me/${username}?text=${encodeURIComponent(receipt)}`;
}

/**
 * Send order to Telegram Bot via HTTP API (if token and chat id are set)
 * @param {Object} order
 * @param {'uz' | 'ru'} [lang='uz']
 * @param {Object} [customConfig]
 * @returns {Promise<{ success: boolean, data?: any, error?: string }>}
 */
export async function sendOrderToTelegramBot(order, lang = 'uz', customConfig = {}) {
  const token = customConfig.botToken || TELEGRAM_CONFIG.BOT_TOKEN;
  const chatId = customConfig.chatId || TELEGRAM_CONFIG.CHAT_ID;

  const text = formatOrderReceipt(order, lang);

  // If no server token configured, return simulated success and log
  if (!token || !chatId) {
    console.info('[Telegram Bot] Bot token yoki Chat ID belgilanmagan. Xabar shakllantirildi:\n', text);
    return {
      success: true,
      simulated: true,
      text
    };
  }

  try {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: text
      })
    });

    const data = await response.json();
    if (data.ok) {
      return { success: true, data };
    } else {
      return { success: false, error: data.description || 'Telegram API xatoligi' };
    }
  } catch (error) {
    console.error('[Telegram Bot API Error]:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Send payment confirmation alert to Telegram Bot
 * @param {Object} order
 * @param {string} paymentMethod
 * @param {string} [transactionId]
 * @param {'uz' | 'ru'} [lang='uz']
 * @returns {Promise<{ success: boolean, data?: any, error?: string }>}
 */
export async function sendPaymentNotificationToTelegramBot(order, paymentMethod, transactionId = '', lang = 'uz') {
  const token = TELEGRAM_CONFIG.BOT_TOKEN;
  const chatId = TELEGRAM_CONFIG.CHAT_ID;

  if (!token || !chatId) return { success: false, error: 'Token or ChatId missing' };

  const isUz = lang === 'uz';
  const text = isUz
    ? `ISLOMBEK ATELIER — TO‘LOV QABUL QILINDI\n` +
      `---------------------------------\n` +
      `Buyurtma raqami: #${order.order_number}\n` +
      `To‘lov tizimi: ${paymentMethod.toUpperCase()}\n` +
      `Tranzaksiya ID: ${transactionId || 'SIM-' + Date.now()}\n` +
      `Summa: ${formatPrice(order.total_amount, lang)}\n` +
      `Mijoz: ${order.customer_name} (${order.customer_phone})\n` +
      `Holati: TO‘LANGAN (Ombor qoldig‘i yangilandi)`
    : `ISLOMBEK ATELIER — ОПЛАТА ПОЛУЧЕНА\n` +
      `---------------------------------\n` +
      `Номер заказа: #${order.order_number}\n` +
      `Платежная система: ${paymentMethod.toUpperCase()}\n` +
      `ID транзакции: ${transactionId || 'SIM-' + Date.now()}\n` +
      `Сумма: ${formatPrice(order.total_amount, lang)}\n` +
      `Клиент: ${order.customer_name} (${order.customer_phone})\n` +
      `Статус: ОПЛАЧЕНО`;

  try {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: text
      })
    });
    const data = await response.json();
    return { success: !!data.ok, data };
  } catch (err) {
    console.error('[Telegram Payment Alert Error]:', err);
    return { success: false, error: err.message };
  }
}
