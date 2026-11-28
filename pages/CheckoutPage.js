import { formatPrice } from '../components/ProductCard.js';
import { dbService } from '../src/dbService.js';
import { t } from '../src/i18n.js';

/**
 * Creates Checkout Page HTML string
 * @param {Object} props
 * @param {Array} props.cartItems
 * @param {Object} props.formData
 * @param {'uz' | 'ru'} props.lang
 * @returns {string}
 */
export function createCheckoutPage({ cartItems = [], formData = {}, lang = 'uz' }) {
  const isUz = lang === 'uz';
  const allProducts = dbService.getAllProducts();
  const branches = dbService.getBranches();

  // If cart is empty
  if (cartItems.length === 0) {
    return `
      <div class="checkout-page">
        <div class="container" style="text-align: center; padding-block: 60px;">
          <h2 style="font-size: 1.75rem; margin-bottom: 12px;">${t('cartEmptyTitle', lang)}</h2>
          <p style="color: var(--text-secondary); margin-bottom: 24px;">${t('cartEmptyDesc', lang)}</p>
          <a href="#home" data-route="home" class="btn btn-primary">
            ${t('backToStore', lang)}
          </a>
        </div>
      </div>
    `;
  }

  // Calculate Subtotal
  let subtotal = 0;
  const itemsDetails = cartItems.map(item => {
    const prod = allProducts.find(p => p.id === item.productId);
    const variant = prod?.variants[item.variantIndex] || prod?.variants[0];
    const unitPrice = item.price || prod?.discount_price || prod?.base_price || 0;
    const itemTotal = unitPrice * item.quantity;
    subtotal += itemTotal;

    return {
      product: prod,
      variant,
      size: item.size,
      quantity: item.quantity,
      unitPrice,
      itemTotal,
      name: prod ? (isUz ? prod.name_uz : prod.name_ru) : 'Kiyim',
      color: variant ? (isUz ? variant.color_name_uz : variant.color_name_ru) : '',
      image: variant?.images[0] || 'https://via.placeholder.com/80'
    };
  });

  // Delivery fee logic: Free over 500,000 UZS or 30,000 UZS for courier; 0 for pickup
  const deliveryType = formData.delivery_type || 'delivery';
  const isCourier = deliveryType === 'delivery';
  const deliveryFee = isCourier ? (subtotal >= 500000 ? 0 : 30000) : 0;
  const grandTotal = subtotal + deliveryFee;

  const paymentMethod = formData.payment_method || 'click';
  const selectedBranchId = formData.branch_id || branches[0]?.id || 'branch-1';

  return `
    <div class="checkout-page">
      <div class="container">
        
        <!-- Header -->
        <div style="margin-bottom: 32px;">
          <h1 style="font-size: clamp(1.8rem, 3.5vw, 2.5rem); text-transform: uppercase;">
            ${t('checkoutPageTitle', lang)}
          </h1>
          <p style="font-size: 14px; color: var(--text-secondary); margin-top: 6px;">
            ${isUz ? 'Ma‘lumotlaringizni kiriting va xaridni qulay usulda yakunlang' : 'Заполните данные для быстрой доставки вашего заказа'}
          </p>
        </div>

        <form id="checkout-main-form" class="checkout-grid">
          
          <!-- Left Column: Steps -->
          <div>
            
            <!-- Step 1: Customer Contact Info -->
            <div class="checkout-section">
              <div class="checkout-section-title">
                <span>${t('customerInfoStep', lang)}</span>
                <span class="checkout-section-step">QADAM 1/3</span>
              </div>

              <div class="checkout-form-row">
                <div class="admin-input-group">
                  <label class="admin-label" for="checkout-name">${t('fullNameLabel', lang)}</label>
                  <input 
                    type="text" 
                    id="checkout-name" 
                    class="admin-input" 
                    placeholder="Masalan: Sardor Rahimov" 
                    value="${formData.customer_name || ''}" 
                    required 
                  />
                </div>

                <div class="admin-input-group">
                  <label class="admin-label" for="checkout-phone">${t('phoneLabel', lang)}</label>
                  <input 
                    type="tel" 
                    id="checkout-phone" 
                    class="admin-input" 
                    placeholder="+998 90 123 45 67" 
                    value="${formData.customer_phone || ''}" 
                    required 
                  />
                </div>
              </div>

              <div class="admin-input-group" style="margin-top: 14px;">
                <label class="admin-label" for="checkout-notes">${t('notesLabel', lang)}</label>
                <input 
                  type="text" 
                  id="checkout-notes" 
                  class="admin-input" 
                  placeholder="${t('notesPlaceholder', lang)}" 
                  value="${formData.notes || ''}" 
                />
              </div>
            </div>

            <!-- Step 2: Delivery Method -->
            <div class="checkout-section">
              <div class="checkout-section-title">
                <span>${t('deliveryStep', lang)}</span>
                <span class="checkout-section-step">QADAM 2/3</span>
              </div>

              <div class="option-cards-group">
                <!-- Option A: Courier -->
                <label class="option-card ${isCourier ? 'is-active' : ''}">
                  <input 
                    type="radio" 
                    name="delivery_type" 
                    value="delivery" 
                    class="option-radio" 
                    ${isCourier ? 'checked' : ''} 
                  />
                  <div class="option-card-content">
                    <div class="option-card-title">
                      <span>${t('deliveryCourier', lang)}</span>
                      <span style="font-size: 13px; font-weight: 700; color: ${subtotal >= 500000 ? 'var(--status-success)' : 'var(--text-primary)'};">
                        ${subtotal >= 500000 ? t('freeDelivery', lang) : '30 000 so‘m'}
                      </span>
                    </div>
                    <div class="option-card-desc">
                      ${t('deliveryCourierDesc', lang)}
                      ${subtotal < 500000 ? `<br/><span style="color: var(--text-primary); font-weight: 500;">(500 000 so‘mdan ortiq xaridlarda yetkazib berish bepul!)</span>` : ''}
                    </div>
                  </div>
                </label>

                <!-- Option B: Pickup -->
                <label class="option-card ${!isCourier ? 'is-active' : ''}">
                  <input 
                    type="radio" 
                    name="delivery_type" 
                    value="pickup" 
                    class="option-radio" 
                    ${!isCourier ? 'checked' : ''} 
                  />
                  <div class="option-card-content">
                    <div class="option-card-title">
                      <span>${t('deliveryPickup', lang)}</span>
                      <span style="font-size: 13px; font-weight: 700; color: var(--status-success);">
                        ${t('freeDelivery', lang)}
                      </span>
                    </div>
                    <div class="option-card-desc">
                      ${t('deliveryPickupDesc', lang)}
                    </div>
                  </div>
                </label>
              </div>

              <!-- Address Details if Courier -->
              <div id="checkout-address-box" style="margin-top: 18px; display: ${isCourier ? 'block' : 'none'};">
                <div class="admin-input-group">
                  <label class="admin-label" for="checkout-address">${t('deliveryAddressLabel', lang)}</label>
                  <textarea 
                    id="checkout-address" 
                    class="admin-textarea" 
                    placeholder="${t('deliveryAddressPlaceholder', lang)}" 
                    ${isCourier ? 'required' : ''}
                  >${formData.address || ''}</textarea>
                </div>
              </div>

              <!-- Branch Selector if Pickup -->
              <div id="checkout-branch-box" style="margin-top: 18px; display: ${!isCourier ? 'block' : 'none'};">
                <div class="admin-input-group">
                  <label class="admin-label">${t('chooseBranchPrompt', lang)}</label>
                  <div style="display: flex; flex-direction: column; gap: 8px;">
                    ${branches.map(b => `
                      <label style="display: flex; align-items: flex-start; gap: 10px; padding: 10px 14px; border: 1px solid var(--border-light); border-radius: var(--radius-xs); cursor: pointer; background: var(--bg-surface-elevated);">
                        <input type="radio" name="pickup_branch" value="${b.id}" ${selectedBranchId === b.id ? 'checked' : ''} style="margin-top: 3px;" />
                        <div>
                          <div style="font-weight: 600; font-size: 13px;">${isUz ? b.name_uz : b.name_ru}</div>
                          <div style="font-size: 12px; color: var(--text-secondary); margin-top: 2px;">${isUz ? b.address_uz : b.address_ru}</div>
                          <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${isUz ? b.working_hours : b.working_hours_ru}</div>
                        </div>
                      </label>
                    `).join('')}
                  </div>
                </div>
              </div>

            </div>

            <!-- Step 3: Payment Method -->
            <div class="checkout-section">
              <div class="checkout-section-title">
                <span>${t('paymentStep', lang)}</span>
                <span class="checkout-section-step">QADAM 3/3</span>
              </div>

              <div class="payment-methods-grid">
                <!-- Click -->
                <label class="payment-method-card ${paymentMethod === 'click' ? 'is-active' : ''}">
                  <div>
                    <span class="payment-brand-badge payment-brand-click">CLICK</span>
                    <div style="font-weight: 600; font-size: 13px; margin-top: 6px;">${t('paymentClick', lang)}</div>
                    <div style="font-size: 11px; color: var(--text-secondary); margin-top: 2px;">${t('paymentClickDesc', lang)}</div>
                  </div>
                  <input type="radio" name="payment_method" value="click" ${paymentMethod === 'click' ? 'checked' : ''} style="accent-color: #0073FF;" />
                </label>

                <!-- Payme -->
                <label class="payment-method-card ${paymentMethod === 'payme' ? 'is-active' : ''}">
                  <div>
                    <span class="payment-brand-badge payment-brand-payme">PAYME</span>
                    <div style="font-weight: 600; font-size: 13px; margin-top: 6px;">${t('paymentPayme', lang)}</div>
                    <div style="font-size: 11px; color: var(--text-secondary); margin-top: 2px;">${t('paymentPaymeDesc', lang)}</div>
                  </div>
                  <input type="radio" name="payment_method" value="payme" ${paymentMethod === 'payme' ? 'checked' : ''} style="accent-color: #00CCCC;" />
                </label>

                <!-- Telegram -->
                <label class="payment-method-card ${paymentMethod === 'telegram' ? 'is-active' : ''}">
                  <div>
                    <span class="payment-brand-badge payment-brand-telegram">TELEGRAM</span>
                    <div style="font-weight: 600; font-size: 13px; margin-top: 6px;">${t('paymentTelegram', lang)}</div>
                    <div style="font-size: 11px; color: var(--text-secondary); margin-top: 2px;">${t('paymentTelegramDesc', lang)}</div>
                  </div>
                  <input type="radio" name="payment_method" value="telegram" ${paymentMethod === 'telegram' ? 'checked' : ''} style="accent-color: #0088CC;" />
                </label>

                <!-- Cash / Terminal -->
                <label class="payment-method-card ${paymentMethod === 'cash' ? 'is-active' : ''}">
                  <div>
                    <span class="payment-brand-badge payment-brand-cash">NAQD / KARTA</span>
                    <div style="font-weight: 600; font-size: 13px; margin-top: 6px;">${t('paymentCash', lang)}</div>
                    <div style="font-size: 11px; color: var(--text-secondary); margin-top: 2px;">${t('paymentCashDesc', lang)}</div>
                  </div>
                  <input type="radio" name="payment_method" value="cash" ${paymentMethod === 'cash' ? 'checked' : ''} style="accent-color: var(--text-primary);" />
                </label>
              </div>
            </div>

          </div>

          <!-- Right Column: Order Summary (Sticky) -->
          <div>
            <div class="checkout-summary-box">
              <h3 style="font-size: 1.15rem; font-weight: 700; text-transform: uppercase; margin-bottom: 18px; padding-bottom: 12px; border-bottom: 1px solid var(--border-light);">
                ${t('orderSummaryStep', lang)} (${cartItems.reduce((s, i) => s + i.quantity, 0)})
              </h3>

              <!-- Items List -->
              <div class="summary-items-list">
                ${itemsDetails.map(it => `
                  <div class="summary-item">
                    <img src="${it.image}" alt="${it.name}" class="summary-item-img" />
                    <div class="summary-item-info">
                      <div class="summary-item-title">${it.name}</div>
                      <div class="summary-item-meta">${it.color} / ${it.size} x ${it.quantity}</div>
                      <div style="font-weight: 700; font-size: 13px; margin-top: 2px;">${formatPrice(it.itemTotal, lang)}</div>
                    </div>
                  </div>
                `).join('')}
              </div>

              <!-- Pricing Rows -->
              <div style="border-top: 1px solid var(--border-light); padding-top: 14px;">
                <div class="summary-pricing-row">
                  <span>${t('subtotal', lang)}</span>
                  <span style="font-weight: 600; color: var(--text-primary);">${formatPrice(subtotal, lang)}</span>
                </div>

                <div class="summary-pricing-row">
                  <span>${t('deliveryFee', lang)}</span>
                  <span style="font-weight: 600; color: ${deliveryFee === 0 ? 'var(--status-success)' : 'var(--text-primary)'};">
                    ${deliveryFee === 0 ? t('freeDelivery', lang) : formatPrice(deliveryFee, lang)}
                  </span>
                </div>

                <div class="summary-total-row">
                  <span>${t('totalAmount', lang)}</span>
                  <span style="color: var(--text-primary);">${formatPrice(grandTotal, lang)}</span>
                </div>
              </div>

              <!-- Submit Button -->
              <button 
                type="submit" 
                class="btn btn-primary btn-full btn-lg" 
                id="checkout-submit-btn" 
                style="margin-top: 24px;"
              >
                ${t('placeOrderBtn', lang)}
              </button>

              <div style="text-align: center; margin-top: 14px; font-size: 11px; color: var(--text-muted); line-height: 1.4;">
                Tugmani bosish orqali siz <a href="#" style="text-decoration: underline;">Ommaviy oferta</a> shartlariga rozilik bildirasiz.
              </div>
            </div>
          </div>

        </form>

      </div>
    </div>
  `;
}

/**
 * Creates Order Success Page HTML
 * @param {Object} props
 * @param {Object} props.order
 * @param {'uz' | 'ru'} props.lang
 * @returns {string}
 */
export function createOrderSuccessPage({ order, lang = 'uz' }) {
  const isUz = lang === 'uz';

  return `
    <div class="container">
      <div class="order-success-wrapper">
        <div class="order-success-card">
          <span class="success-badge-pill">
            ${order.payment_status === 'paid' ? (isUz ? 'To‘landi va Tasdiqlandi' : 'Оплачено и Подтверждено') : (isUz ? 'Qabul Qilindi' : 'Принят')}
          </span>

          <h1 style="font-size: clamp(1.75rem, 3.5vw, 2.25rem); font-weight: 800; text-transform: uppercase;">
            ${t('orderSuccessTitle', lang)}
          </h1>
          <p style="font-size: 15px; color: var(--text-secondary); margin-top: 8px;">
            ${t('orderSuccessSubtitle', lang)}
          </p>

          <!-- Order Details Card -->
          <div style="background-color: var(--bg-surface-elevated); border: 1px solid var(--border-light); border-radius: var(--radius-sm); padding: 16px; margin-block: 24px; text-align: left; font-size: 14px;">
            <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px; border-bottom: 1px solid var(--border-light); padding-bottom: 10px; margin-bottom: 10px;">
              <span style="color: var(--text-secondary);">${t('orderNumber', lang)}</span>
              <strong style="font-family: monospace; font-size: 15px;">${order.order_number}</strong>
            </div>

            <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px; margin-bottom: 8px;">
              <span style="color: var(--text-secondary);">${isUz ? 'Mijoz:' : 'Клиент:'}</span>
              <span style="font-weight: 600; word-break: break-word;">${order.customer_name} (${order.customer_phone})</span>
            </div>

            <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px; margin-bottom: 8px;">
              <span style="color: var(--text-secondary);">${isUz ? 'Yetkazib berish:' : 'Доставка:'}</span>
              <span>${order.delivery_type === 'delivery' ? (isUz ? 'Kuryer orqali' : 'Курьером') : (isUz ? 'Filialdan olib ketish' : 'Самовывоз')}</span>
            </div>

            <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px; margin-bottom: 8px;">
              <span style="color: var(--text-secondary);">${isUz ? 'To‘lov usuli:' : 'Способ оплаты:'}</span>
              <span class="badge badge-outline">${order.payment_method.toUpperCase()} (${order.payment_status === 'paid' ? (isUz ? 'To‘langan' : 'Оплачено') : (isUz ? 'Kutilmoqda' : 'В ожидании')})</span>
            </div>

            <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px; border-top: 1px solid var(--border-light); padding-top: 10px; margin-top: 10px; font-weight: 700; font-size: 16px;">
              <span>${t('totalAmount', lang)}</span>
              <span>${formatPrice(order.total_amount, lang)}</span>
            </div>
          </div>

          <!-- Action Buttons -->
          <div style="display: flex; flex-direction: column; gap: 10px;">
            ${order.payment_method === 'telegram' || order.payment_status !== 'paid' ? `
              <button type="button" class="btn btn-outline btn-full" id="success-open-telegram-btn" style="color: #0088cc; border-color: #0088cc;">
                ${t('openTelegramReceipt', lang)}
              </button>
            ` : ''}

            <a href="#home" data-route="home" class="btn btn-primary btn-full">
              ${t('backToStore', lang)}
            </a>
          </div>

        </div>
      </div>
    </div>
  `;
}

/**
 * Creates Payment Gateway Simulation Modal content for Click & Payme
 * @param {Object} props
 * @param {Object} props.order
 * @param {'click' | 'payme'} props.provider
 * @param {'uz' | 'ru'} props.lang
 * @returns {{ title: string, bodyHtml: string, footerHtml: string }}
 */
export function createPaymentGatewayModalContent({ order, provider = 'click', lang = 'uz' }) {
  const isClick = provider === 'click';
  const brandName = isClick ? 'CLICK' : 'PAYME';
  const brandBadgeClass = isClick ? 'payment-brand-click' : 'payment-brand-payme';
  const brandDesc = isClick
    ? 'Click Merchant To‘lov Shlyuzi'
    : 'Payme Checkout To‘lov Tizimi';

  const title = `
    <div style="display: flex; align-items: center; gap: 10px;">
      <span class="payment-brand-badge ${brandBadgeClass}" style="font-size: 11px; padding: 4px 10px;">${brandName}</span>
      <span>${brandDesc}</span>
    </div>
  `;

  const bodyHtml = `
    <div class="payment-gateway-modal" style="padding: 0; box-shadow: none; border: none; background: transparent;">
      <div style="text-align: center; margin-bottom: 20px;">
        <div style="font-size: 13px; color: var(--text-secondary);">
          Buyurtma raqami: <strong style="font-family: monospace; font-size: 14px; color: var(--text-primary);">${order.order_number}</strong>
        </div>
      </div>

      <div class="gateway-amount-box" style="margin-bottom: 20px;">
        <div style="font-size: 12px; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.05em;">
          To‘lanadigan summa
        </div>
        <div class="gateway-amount-val">
          ${formatPrice(order.total_amount, lang)}
        </div>
      </div>

      <div style="background-color: var(--bg-surface-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); padding: 14px; margin-bottom: 20px; font-size: 13px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
          <span style="color: var(--text-secondary);">Mijoz:</span>
          <strong>${order.customer_name}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
          <span style="color: var(--text-secondary);">Telefon:</span>
          <strong>${order.customer_phone}</strong>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: var(--text-secondary);">Xavfsizlik:</span>
          <span style="color: var(--status-success); font-weight: 600;">256-bit SSL Shifrlangan</span>
        </div>
      </div>

      <div style="text-align: center; font-size: 11px; color: var(--text-muted); line-height: 1.4;">
        Ushbu to‘lov simulyatsiyasi rasmiy API shlyuzi bilan integratsiya qilingan. Tugma bosilganda to‘lov tasdiqlanadi va ombordagi tovarlar soni avtomatik kamayadi.
      </div>
    </div>
  `;

  const footerHtml = `
    <button type="button" class="btn btn-outline" data-action="close">Bekor qilish</button>
    <button type="button" class="btn btn-primary" id="gateway-confirm-pay-btn" style="${isClick ? 'background-color: #0073FF; border-color: #0073FF;' : 'background-color: #00CCCC; color: #181818; border-color: #00CCCC;'}">
      To‘lovni tasdiqlash (${formatPrice(order.total_amount, lang)})
    </button>
  `;

  return { title, bodyHtml, footerHtml };
}
