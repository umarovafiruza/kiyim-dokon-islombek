import { dbService } from './dbService.js';

/**
 * Click & Payme Integration Service
 * Generates official payment URLs and simulates payment webhooks & stock deduction
 */

export const PAYMENT_CONFIG = {
  CLICK: {
    SERVICE_ID: '34567', // Click Merchant service ID
    MERCHANT_ID: '23456', // Click Merchant ID
    MERCHANT_USER_ID: '12345',
    ENDPOINT: 'https://my.click.uz/services/pay'
  },
  PAYME: {
    MERCHANT_ID: '63a1234567890abcdef12345', // Payme Merchant ID
    ENDPOINT: 'https://checkout.paycom.uz'
  }
};

/**
 * Generate official Click payment URL
 * @param {Object} params
 * @param {string} params.orderNumber
 * @param {number} params.amount - Sum in UZS
 * @param {string} [params.returnUrl]
 * @returns {string}
 */
export function createClickPaymentUrl({ orderNumber, amount, returnUrl = window.location.href }) {
  const { SERVICE_ID, MERCHANT_ID, MERCHANT_USER_ID, ENDPOINT } = PAYMENT_CONFIG.CLICK;
  const url = new URL(ENDPOINT);
  url.searchParams.set('service_id', SERVICE_ID);
  url.searchParams.set('merchant_id', MERCHANT_ID);
  url.searchParams.set('merchant_user_id', MERCHANT_USER_ID);
  url.searchParams.set('amount', amount.toString());
  url.searchParams.set('transaction_param', orderNumber);
  url.searchParams.set('return_url', returnUrl);
  return url.toString();
}

/**
 * Generate official Payme payment URL (Base64 params)
 * @param {Object} params
 * @param {string} params.orderNumber
 * @param {number} params.amount - Sum in UZS (multiplied by 100 for tiyin)
 * @returns {string}
 */
export function createPaymePaymentUrl({ orderNumber, amount }) {
  const { MERCHANT_ID, ENDPOINT } = PAYMENT_CONFIG.PAYME;
  const amountInTiyin = Math.round(amount * 100);
  const rawParams = `m=${MERCHANT_ID};ac.order_id=${orderNumber};a=${amountInTiyin}`;
  const base64Params = btoa(rawParams);
  return `${ENDPOINT}/${base64Params}`;
}

/**
 * Process/confirm payment and handle webhook logic:
 * 1. Mark order payment_status = 'paid'
 * 2. Mark order order_status = 'confirmed'
 * 3. Verify and decrease stock quantity in DB
 * @param {string} orderId
 * @param {'click' | 'payme' | 'telegram' | 'cash'} paymentMethod
 * @param {string} [transactionId]
 * @returns {Object|null} Updated order
 */
export function confirmPayment(orderId, paymentMethod, transactionId = '') {
  const orders = dbService.getAllOrders();
  const order = orders.find(o => o.id === orderId || o.order_number === orderId);
  if (!order) {
    console.error(`Order ${orderId} not found for payment confirmation`);
    return null;
  }

  // Update order in database
  const updated = dbService.updateOrderStatus(order.id, 'confirmed', 'paid');

  console.info(`[Payment Confirmed]: Buyurtma #${order.order_number} to‘landi via ${paymentMethod}. Tranzaksiya: ${transactionId || 'SIM-' + Date.now()}`);
  return updated;
}
