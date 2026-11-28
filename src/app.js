import branchesData from '../data/branches.json' with { type: 'json' };
import {
  Icons,
  Modal,
  Drawer,
  initProductCardInteractions,
  formatPrice
} from '../components/index.js';
import { toast } from '../components/Toast.js';
import { t, getSavedLang, saveLang } from './i18n.js';
import { cartService } from './cartService.js';
import { wishlistService } from './wishlistService.js';
import { dbService } from './dbService.js';
import { adminAuth } from './adminAuth.js';
import {
  DEFAULT_FILTER_CRITERIA,
  filterAndSortProducts,
  countActiveFilters
} from './filterService.js';
import { createHeader } from '../components/Header.js';
import { createFooter } from '../components/Footer.js';
import { createLandingPage, createHomePage } from '../pages/HomePage.js';
import { createPDPPage } from '../pages/PDPPage.js';
import { createBranchesPage } from '../pages/BranchesPage.js';
import { createAdminLoginView, createAdminDashboardView } from '../pages/AdminPage.js';
import {
  createCheckoutPage,
  createOrderSuccessPage,
  createPaymentGatewayModalContent
} from '../pages/CheckoutPage.js';
import {
  confirmPayment,
  createClickPaymentUrl,
  createPaymePaymentUrl
} from './paymentService.js';
import {
  getTelegramShareUrl,
  formatOrderReceipt,
  sendOrderToTelegramBot,
  sendPaymentNotificationToTelegramBot
} from './telegramService.js';

// Application State
const state = {
  lang: getSavedLang(),
  currentRoute: window.location.hash.replace('#', '') || 'home', // 'home' | 'catalog' | 'pdp' | 'branches' | 'about' | 'admin' | 'checkout' | 'order-success'
  selectedProductId: null,
  selectedBranchId: 'branch-1',
  filterCriteria: { ...DEFAULT_FILTER_CRITERIA },
  tempFilterCriteria: { ...DEFAULT_FILTER_CRITERIA },
  checkoutForm: {
    customer_name: '',
    customer_phone: '',
    delivery_type: 'delivery', // 'delivery' | 'pickup'
    address: '',
    branch_id: 'branch-1',
    payment_method: 'click', // 'click' | 'payme' | 'telegram' | 'cash'
    notes: ''
  },
  lastCompletedOrder: null,
  adminState: {
    activeTab: 'dashboard', // 'dashboard' | 'products' | 'stock' | 'orders'
    loginError: ''
  },
  pdpState: {
    activeVariantIndex: 0,
    activeImageIndex: 0,
    selectedSize: null,
    quantity: 1
  }
};

// Global Modals and Drawers
let sizeGuideModal;
let quickAddModal;
let cartDrawer;
let filterDrawer;
let mobileNavDrawer;
let productFormModal;
let paymentGatewayModal;

/**
 * Initialize Modals and Drawers
 */
function initModalsAndDrawers() {
  // 1. Size Guide Modal
  sizeGuideModal = new Modal({
    id: 'app-size-guide-modal',
    title: t('sizeGuideTitle', state.lang),
    bodyHtml: `
      <div style="font-size: 14px; line-height: 1.6;">
        <p style="margin-bottom: 16px;">
          ${t('sizeGuideDesc', state.lang)}
        </p>
        <div style="overflow-x: auto; -webkit-overflow-scrolling: touch; margin-inline: -8px; padding-inline: 8px;">
          <table style="width: 100%; min-width: 300px; border-collapse: collapse; text-align: left; font-size: 13px;">
            <thead>
              <tr style="border-bottom: 2px solid var(--border-subtle); background-color: var(--bg-surface-elevated);">
                <th style="padding: 10px 12px;">${t('sizeColumn', state.lang)}</th>
                <th style="padding: 10px 12px;">${t('chestColumn', state.lang)}</th>
                <th style="padding: 10px 12px;">${t('waistColumn', state.lang)}</th>
                <th style="padding: 10px 12px;">${t('heightColumn', state.lang)}</th>
              </tr>
            </thead>
            <tbody>
              <tr style="border-bottom: 1px solid var(--border-light);">
                <td style="padding: 10px 12px; font-weight: 600;">S</td>
                <td style="padding: 10px 12px;">88 - 94 sm</td>
                <td style="padding: 10px 12px;">74 - 80 sm</td>
                <td style="padding: 10px 12px;">165 - 173 sm</td>
              </tr>
              <tr style="border-bottom: 1px solid var(--border-light);">
                <td style="padding: 10px 12px; font-weight: 600;">M</td>
                <td style="padding: 10px 12px;">96 - 102 sm</td>
                <td style="padding: 10px 12px;">82 - 88 sm</td>
                <td style="padding: 10px 12px;">172 - 180 sm</td>
              </tr>
              <tr style="border-bottom: 1px solid var(--border-light);">
                <td style="padding: 10px 12px; font-weight: 600;">L</td>
                <td style="padding: 10px 12px;">104 - 110 sm</td>
                <td style="padding: 10px 12px;">90 - 96 sm</td>
                <td style="padding: 10px 12px;">178 - 186 sm</td>
              </tr>
              <tr style="border-bottom: 1px solid var(--border-light);">
                <td style="padding: 10px 12px; font-weight: 600;">XL</td>
                <td style="padding: 10px 12px;">112 - 118 sm</td>
                <td style="padding: 10px 12px;">98 - 104 sm</td>
                <td style="padding: 10px 12px;">184 - 192 sm</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p style="margin-top: 16px; font-size: 12px; color: var(--text-muted);">
          ${t('sizeGuideNote', state.lang)}
        </p>
      </div>
    `,
    footerHtml: `
      <button class="btn btn-primary" data-action="close">${t('understandBtn', state.lang)}</button>
    `
  });

  // 2. Quick Add Modal
  quickAddModal = new Modal({
    id: 'app-quick-add-modal',
    title: t('quickAdd', state.lang)
  });

  // 3. Cart Drawer
  cartDrawer = new Drawer({
    id: 'app-cart-drawer',
    direction: 'right',
    title: t('cartTitle', state.lang)
  });

  // 4. Filter Drawer
  filterDrawer = new Drawer({
    id: 'app-filter-drawer',
    direction: 'left',
    title: t('filters', state.lang)
  });

  // 5. Mobile Nav Drawer
  mobileNavDrawer = new Drawer({
    id: 'app-mobile-nav-drawer',
    direction: 'left',
    title: `${t('brandName', state.lang)} ${t('brandTag', state.lang)}`
  });

  // 6. Admin Product Form Modal (CRUD)
  productFormModal = new Modal({
    id: 'app-product-form-modal',
    title: 'Mahsulotni Saqlash'
  });

  // 7. Payment Gateway Simulation Modal
  paymentGatewayModal = new Modal({
    id: 'app-payment-gateway-modal',
    title: 'To‘lov Shlyuzi'
  });
}

/**
 * Update Cart Drawer HTML
 */
function updateCartDrawerUI() {
  const isUz = state.lang === 'uz';
  const cartItems = cartService.getItems();
  const totals = cartService.getTotals();
  const allProducts = dbService.getAllProducts();

  // Update badge in header
  const badgeEl = document.getElementById('cart-badge-count');
  if (badgeEl) {
    badgeEl.textContent = totals.totalCount;
    badgeEl.style.display = totals.totalCount > 0 ? 'flex' : 'none';
  }

  const itemsHtml = cartItems.map((item, idx) => {
    const product = allProducts.find(p => p.id === item.productId);
    if (!product) return '';
    const variant = product.variants[item.variantIndex] || product.variants[0];
    const itemTotal = (item.price || product.discount_price || product.base_price) * item.quantity;
    const name = isUz ? product.name_uz : product.name_ru;
    const color = isUz ? variant.color_name_uz : variant.color_name_ru;

    return `
      <div style="display: flex; gap: 14px; padding-bottom: 16px; border-bottom: 1px solid var(--border-light);" data-cart-index="${idx}">
        <img 
          src="${variant.images[0]}" 
          alt="${name}" 
          style="width: 72px; height: 96px; object-fit: cover; border-radius: var(--radius-sm);" 
        />
        <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
              <h4 style="font-size: 14px; font-weight: 600; line-height: 1.3;">${name}</h4>
              <button 
                type="button" 
                class="cart-item-remove-btn" 
                data-index="${idx}" 
                style="color: var(--text-muted); cursor: pointer; padding: 4px;"
                title="${t('removeItem', state.lang)}"
              >
                ${Icons.trash(16)}
              </button>
            </div>
            <div style="font-size: 12px; color: var(--text-secondary); margin-top: 4px;">
              ${color} / ${item.size}
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px;">
            <div style="display: flex; align-items: center; border: 1px solid var(--border-subtle); border-radius: var(--radius-xs);">
              <button type="button" class="cart-qty-btn" data-action="minus" data-index="${idx}" style="padding: 4px 8px; cursor: pointer;">
                ${Icons.minus(12)}
              </button>
              <span style="padding: 0 8px; font-size: 13px; font-weight: 600;">${item.quantity}</span>
              <button type="button" class="cart-qty-btn" data-action="plus" data-index="${idx}" style="padding: 4px 8px; cursor: pointer;">
                ${Icons.plus(12)}
              </button>
            </div>
            <span style="font-size: 14px; font-weight: 600;">${formatPrice(itemTotal, state.lang)}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');

  cartDrawer.setContent({
    title: `${t('cartTitle', state.lang)} (${totals.totalCount})`,
    bodyHtml: cartItems.length > 0 
      ? `<div style="display: flex; flex-direction: column; gap: 16px;">${itemsHtml}</div>`
      : `
        <div style="text-align: center; padding: 48px 20px;">
          <h4 style="font-size: 16px; margin-bottom: 6px;">${t('cartEmptyTitle', state.lang)}</h4>
          <p style="font-size: 13px; color: var(--text-secondary);">${t('cartEmptyDesc', state.lang)}</p>
        </div>
      `,
    footerHtml: cartItems.length > 0 ? `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <span style="font-size: 15px; color: var(--text-secondary);">${t('totalAmount', state.lang)}</span>
        <span style="font-size: 18px; font-weight: 700;">${formatPrice(totals.totalAmount, state.lang)}</span>
      </div>
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <button type="button" class="btn btn-primary btn-full" id="drawer-checkout-btn">
          ${t('checkoutBtn', state.lang)}
        </button>
        <button type="button" class="btn btn-outline btn-full" id="drawer-telegram-btn" style="color: #0088cc; border-color: #0088cc;">
          ${Icons.send(18)} ${t('telegramCheckoutBtn', state.lang)}
        </button>
      </div>
    ` : ''
  });

  // Attach cart interaction events
  const drawerBody = document.getElementById('app-cart-drawer-body');
  if (drawerBody) {
    drawerBody.querySelectorAll('.cart-qty-btn').forEach(btn => {
      btn.onclick = (e) => {
        const action = e.currentTarget.dataset.action;
        const index = parseInt(e.currentTarget.dataset.index, 10);
        if (action === 'plus') {
          cartService.incrementQuantity(index);
        } else if (action === 'minus') {
          cartService.decrementQuantity(index);
        }
      };
    });

    drawerBody.querySelectorAll('.cart-item-remove-btn').forEach(btn => {
      btn.onclick = (e) => {
        const index = parseInt(e.currentTarget.dataset.index, 10);
        cartService.removeItem(index);
      };
    });
  }

  // Bind footer checkout buttons
  document.getElementById('drawer-checkout-btn')?.addEventListener('click', () => {
    cartDrawer.close();
    state.currentRoute = 'checkout';
    window.location.hash = 'checkout';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderApp();
  });

  document.getElementById('drawer-telegram-btn')?.addEventListener('click', () => {
    cartDrawer.close();
    state.checkoutForm.payment_method = 'telegram';
    state.currentRoute = 'checkout';
    window.location.hash = 'checkout';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderApp();
  });
}

/**
 * Update Filter Drawer UI
 */
function updateFilterDrawerUI() {
  const isUz = state.lang === 'uz';
  const criteria = state.tempFilterCriteria;
  const allProducts = dbService.getAllProducts();
  const categories = dbService.getCategories();
  const filteredCount = filterAndSortProducts(allProducts, criteria, state.lang).length;

  filterDrawer.setContent({
    title: t('filters', state.lang),
    bodyHtml: `
      <div style="display: flex; flex-direction: column; gap: 24px;" id="filter-drawer-form">
        
        <!-- Gender Filter -->
        <div>
          <h4 style="font-size: 13px; font-weight: 700; text-transform: uppercase; margin-bottom: 10px;">${t('gender', state.lang)}</h4>
          <div style="display: flex; gap: 8px;">
            <button type="button" class="btn btn-outline btn-sm filter-gender-btn ${criteria.gender === 'all' ? 'is-active' : ''}" data-gender="all" style="${criteria.gender === 'all' ? 'background: var(--text-primary); color: white;' : ''}">
              ${t('genderAll', state.lang)}
            </button>
            <button type="button" class="btn btn-outline btn-sm filter-gender-btn ${criteria.gender === 'men' ? 'is-active' : ''}" data-gender="men" style="${criteria.gender === 'men' ? 'background: var(--text-primary); color: white;' : ''}">
              ${t('genderMen', state.lang)}
            </button>
            <button type="button" class="btn btn-outline btn-sm filter-gender-btn ${criteria.gender === 'women' ? 'is-active' : ''}" data-gender="women" style="${criteria.gender === 'women' ? 'background: var(--text-primary); color: white;' : ''}">
              ${t('genderWomen', state.lang)}
            </button>
          </div>
        </div>

        <!-- Categories Filter -->
        <div>
          <h4 style="font-size: 13px; font-weight: 700; text-transform: uppercase; margin-bottom: 10px;">${t('categories', state.lang)}</h4>
          <div style="display: flex; flex-direction: column; gap: 8px; font-size: 14px;">
            ${categories.filter(c => c.id !== 'all').map(cat => {
              const countInCat = allProducts.filter(p => p.category_id === cat.id).length;
              const isChecked = criteria.category === cat.id;
              return `
                <label style="display: flex; align-items: center; justify-content: space-between; cursor: pointer; padding: 4px 0;">
                  <span style="display: flex; align-items: center; gap: 8px;">
                    <input type="radio" name="cat-filter-radio" value="${cat.id}" ${isChecked ? 'checked' : ''} />
                    <span>${isUz ? cat.name_uz : cat.name_ru}</span>
                  </span>
                  <span style="font-size: 12px; color: var(--text-muted);">${countInCat}</span>
                </label>
              `;
            }).join('')}
            <label style="display: flex; align-items: center; justify-content: space-between; cursor: pointer; padding: 4px 0;">
              <span style="display: flex; align-items: center; gap: 8px;">
                <input type="radio" name="cat-filter-radio" value="all" ${criteria.category === 'all' ? 'checked' : ''} />
                <span>${t('genderAll', state.lang)}</span>
              </span>
              <span style="font-size: 12px; color: var(--text-muted);">${allProducts.length}</span>
            </label>
          </div>
        </div>

        <!-- Sizes Multi-select Filter -->
        <div>
          <h4 style="font-size: 13px; font-weight: 700; text-transform: uppercase; margin-bottom: 10px;">${t('sizes', state.lang)}</h4>
          <div class="size-chips" id="filter-size-chips">
            ${['XS', 'S', 'M', 'L', 'XL', '2XL'].map(sz => `
              <button 
                type="button" 
                class="size-chip filter-size-chip ${criteria.sizes.includes(sz) ? 'is-active' : ''}" 
                data-size="${sz}"
              >
                ${sz}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Price Range Filter -->
        <div>
          <h4 style="font-size: 13px; font-weight: 700; text-transform: uppercase; margin-bottom: 10px;">${t('priceRange', state.lang)}</h4>
          <div style="display: flex; gap: 10px; align-items: center;">
            <input 
              type="number" 
              id="filter-price-min" 
              class="live-search-input" 
              placeholder="${t('minPrice', state.lang)}" 
              value="${criteria.priceMin || ''}" 
              style="padding-left: 14px; font-size: 13px;"
            />
            <span style="color: var(--text-muted);">-</span>
            <input 
              type="number" 
              id="filter-price-max" 
              class="live-search-input" 
              placeholder="${t('maxPrice', state.lang)}" 
              value="${criteria.priceMax || ''}" 
              style="padding-left: 14px; font-size: 13px;"
            />
          </div>
        </div>

      </div>
    `,
    footerHtml: `
      <div style="display: flex; flex-wrap: wrap; gap: 10px;">
        <button type="button" class="btn btn-outline" id="filter-reset-action-btn" style="flex: 1 1 130px; padding: 12px 14px; font-size: 13px; white-space: normal; text-align: center;">
          ${t('clearAllFilters', state.lang)}
        </button>
        <button type="button" class="btn btn-primary" id="filter-apply-action-btn" style="flex: 2 1 170px; padding: 12px 14px; font-size: 13px; white-space: normal; text-align: center;">
          ${t('showResults', state.lang)} (${filteredCount})
        </button>
      </div>
    `
  });

  // Bind filter drawer interactive controls
  const formEl = document.getElementById('filter-drawer-form');
  if (formEl) {
    formEl.querySelectorAll('.filter-gender-btn').forEach(btn => {
      btn.onclick = () => {
        criteria.gender = btn.dataset.gender;
        updateFilterDrawerUI();
      };
    });

    formEl.querySelectorAll('input[name="cat-filter-radio"]').forEach(radio => {
      radio.onchange = () => {
        criteria.category = radio.value;
        updateFilterDrawerUI();
      };
    });

    formEl.querySelectorAll('.filter-size-chip').forEach(chip => {
      chip.onclick = () => {
        const sz = chip.dataset.size;
        const idx = criteria.sizes.indexOf(sz);
        if (idx > -1) {
          criteria.sizes.splice(idx, 1);
        } else {
          criteria.sizes.push(sz);
        }
        updateFilterDrawerUI();
      };
    });

    const minInput = document.getElementById('filter-price-min');
    const maxInput = document.getElementById('filter-price-max');
    if (minInput) {
      minInput.oninput = (e) => {
        criteria.priceMin = e.target.value ? parseInt(e.target.value, 10) : null;
        const btn = document.getElementById('filter-apply-action-btn');
        if (btn) {
          const count = filterAndSortProducts(allProducts, criteria, state.lang).length;
          btn.textContent = `${t('showResults', state.lang)} (${count})`;
        }
      };
    }
    if (maxInput) {
      maxInput.oninput = (e) => {
        criteria.priceMax = e.target.value ? parseInt(e.target.value, 10) : null;
        const btn = document.getElementById('filter-apply-action-btn');
        if (btn) {
          const count = filterAndSortProducts(allProducts, criteria, state.lang).length;
          btn.textContent = `${t('showResults', state.lang)} (${count})`;
        }
      };
    }
  }

  // Footer Actions inside Filter Drawer
  document.getElementById('filter-reset-action-btn')?.addEventListener('click', () => {
    state.tempFilterCriteria = { ...DEFAULT_FILTER_CRITERIA, sizes: [] };
    state.filterCriteria = { ...DEFAULT_FILTER_CRITERIA, sizes: [] };
    filterDrawer.close();
    renderApp();
  });

  document.getElementById('filter-apply-action-btn')?.addEventListener('click', () => {
    state.filterCriteria = { ...state.tempFilterCriteria, sizes: [...state.tempFilterCriteria.sizes] };
    filterDrawer.close();
    renderApp();
  });
}

/**
 * Update Mobile Nav Drawer UI
 */
function updateMobileNavDrawerUI() {
  const isUz = state.lang === 'uz';

  mobileNavDrawer.setContent({
    title: `${t('brandName', state.lang)} ${t('brandTag', state.lang)}`,
    bodyHtml: `
      <ul class="mobile-nav-list">
        <li><a href="#home" class="mobile-nav-link" data-route="home">${t('navHome', state.lang)}</a></li>
        <li><a href="#catalog" class="mobile-nav-link" data-route="catalog">${t('navCatalog', state.lang)}</a></li>
        <li><a href="#branches" class="mobile-nav-link" data-route="branches">${t('navBranches', state.lang)}</a></li>
        <li><a href="#about" class="mobile-nav-link" data-route="about">${t('navAbout', state.lang)}</a></li>
        <li><a href="#admin" class="mobile-nav-link" data-route="admin" style="color: #2E7D32;">Admin Panel</a></li>
      </ul>
      <div style="margin-top: 36px; padding-top: 24px; border-top: 1px solid var(--border-light);">
        <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 8px;">${isUz ? 'Telefon:' : 'Телефон:'}</div>
        <a href="tel:+998712004488" style="font-weight: 600; font-size: 16px;">+998 71 200 44 88</a>
      </div>
    `
  });

  const bodyEl = document.getElementById('app-mobile-nav-drawer-body');
  if (bodyEl) {
    bodyEl.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.onclick = (e) => {
        e.preventDefault();
        const route = e.currentTarget.dataset.route;
        state.currentRoute = route;
        mobileNavDrawer.close();
        renderApp();
      };
    });
  }
}

/**
 * Handle Quick Add modal for any card
 */
function handleQuickAddModal({ product, variantIndex }) {
  const isUz = state.lang === 'uz';
  const variant = product.variants[variantIndex] || product.variants[0];
  const name = isUz ? product.name_uz : product.name_ru;
  const colorName = isUz ? variant.color_name_uz : variant.color_name_ru;
  const price = product.discount_price || product.base_price;

  quickAddModal.setContent({
    title: t('quickAdd', state.lang),
    bodyHtml: `
      <div style="display: flex; gap: 16px; margin-bottom: 20px;">
        <img 
          src="${variant.images[0]}" 
          alt="${name}" 
          style="width: 80px; height: 106px; object-fit: cover; border-radius: var(--radius-sm);" 
        />
        <div style="display: flex; flex-direction: column; justify-content: center; gap: 4px;">
          <h4 style="font-size: 15px; font-weight: 600;">${name}</h4>
          <div style="font-size: 13px; color: var(--text-secondary);">${colorName}</div>
          <div style="font-size: 16px; font-weight: 700; color: var(--text-primary); margin-top: 4px;">
            ${formatPrice(price, state.lang)}
          </div>
        </div>
      </div>

      <div style="margin-bottom: 12px;">
        <div style="font-size: 13px; font-weight: 600; margin-bottom: 8px;">
          ${t('selectSizePrompt', state.lang)}
        </div>
        <div class="size-chips" id="quick-add-sizes">
          ${variant.sizes.map(s => `
            <button 
              type="button" 
              class="size-chip ${s.stock_qty <= 0 ? 'is-out-of-stock' : ''}" 
              ${s.stock_qty <= 0 ? 'disabled' : ''}
              data-size="${s.size}"
            >
              ${s.size}
            </button>
          `).join('')}
        </div>
      </div>
    `,
    footerHtml: `
      <button class="btn btn-outline" data-action="close">${t('cancel', state.lang)}</button>
      <button class="btn btn-primary" id="confirm-quick-add-btn" disabled>
        ${Icons.shoppingBag(18)} ${t('confirmAddToCart', state.lang)}
      </button>
    `
  });

  const sizeChips = document.querySelectorAll('#quick-add-sizes .size-chip:not(:disabled)');
  const confirmBtn = document.getElementById('confirm-quick-add-btn');
  let selectedSize = null;

  sizeChips.forEach(chip => {
    chip.addEventListener('click', () => {
      sizeChips.forEach(c => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      selectedSize = chip.dataset.size;
      if (confirmBtn) confirmBtn.removeAttribute('disabled');
    });
  });

  confirmBtn?.addEventListener('click', () => {
    if (!selectedSize) return;

    cartService.addItem({
      productId: product.id,
      variantIndex,
      size: selectedSize,
      quantity: 1,
      price
    });

    quickAddModal.close();

    toast.show({
      message: `${name} (${selectedSize}) ${t('itemAddedToCart', state.lang)}`,
      type: 'success',
      actionText: t('viewCart', state.lang),
      onAction: () => cartDrawer.open()
    });
  });

  quickAddModal.open();
}

/**
 * Handle Product Form Modal (Add / Edit) with WebP Image Upload
 */
function handleOpenProductFormModal(productIdToEdit = null) {
  const isEditing = !!productIdToEdit;
  const categories = dbService.getCategories();
  let existing = null;
  if (isEditing) {
    existing = dbService.getProductById(productIdToEdit);
  }

  let uploadedImageWebP = existing?.variants[0]?.images[0] || '';

  productFormModal.setContent({
    title: isEditing ? 'Mahsulotni Tahrirlash' : 'Yangi Mahsulot Qo‘shish',
    bodyHtml: `
      <form id="admin-product-crud-form" style="display: flex; flex-direction: column; gap: 16px;">
        <div class="admin-form-grid-2">
          <div class="admin-input-group">
            <label class="admin-label">Nomi (UZ)*</label>
            <input type="text" id="prod-name-uz" class="admin-input" required value="${existing ? existing.name_uz : ''}" placeholder="Masalan: Oversize Xudi" />
          </div>
          <div class="admin-input-group">
            <label class="admin-label">Nomi (RU)*</label>
            <input type="text" id="prod-name-ru" class="admin-input" required value="${existing ? existing.name_ru : ''}" placeholder="Например: Худи Оверсайз" />
          </div>
        </div>

        <div class="admin-form-grid-3">
          <div class="admin-input-group">
            <label class="admin-label">Artikul (SKU)*</label>
            <input type="text" id="prod-sku" class="admin-input" required value="${existing ? existing.sku : `SKU-${Date.now().toString().slice(-4)}`}" />
          </div>
          <div class="admin-input-group">
            <label class="admin-label">Kategoriya*</label>
            <select id="prod-category" class="admin-select">
              ${categories.filter(c => c.id !== 'all').map(c => `
                <option value="${c.id}" ${existing && existing.category_id === c.id ? 'selected' : ''}>${c.name_uz}</option>
              `).join('')}
            </select>
          </div>
          <div class="admin-input-group">
            <label class="admin-label">Jins</label>
            <select id="prod-gender" class="admin-select">
              <option value="unisex" ${existing && existing.gender === 'unisex' ? 'selected' : ''}>Uniseks</option>
              <option value="men" ${existing && existing.gender === 'men' ? 'selected' : ''}>Erkaklar</option>
              <option value="women" ${existing && existing.gender === 'women' ? 'selected' : ''}>Ayollar</option>
            </select>
          </div>
        </div>

        <div class="admin-form-grid-2">
          <div class="admin-input-group">
            <label class="admin-label">Asosiy narxi (so‘m)*</label>
            <input type="number" id="prod-base-price" class="admin-input" required value="${existing ? existing.base_price : ''}" placeholder="450 000" />
          </div>
          <div class="admin-input-group">
            <label class="admin-label">Chegirma narxi (ixtiyoriy)</label>
            <input type="number" id="prod-discount-price" class="admin-input" value="${existing && existing.discount_price ? existing.discount_price : ''}" placeholder="390 000" />
          </div>
        </div>

        <div class="admin-input-group">
          <label class="admin-label">Tavsif (UZ)</label>
          <textarea id="prod-desc-uz" class="admin-textarea" placeholder="100% paxta, yuqori sifatli mato...">${existing ? existing.description_uz : ''}</textarea>
        </div>

        <!-- WebP Image Upload Box -->
        <div class="admin-input-group">
          <label class="admin-label">Mahsulot Rasmi (WebP formatga avtomatik siqiladi)</label>
          <div class="admin-upload-dropzone" id="admin-image-dropzone">
            <input type="file" id="admin-file-input" accept="image/*" style="display: none;" />
            <div id="dropzone-preview">
              ${uploadedImageWebP 
                ? `<img src="${uploadedImageWebP}" style="height: 120px; border-radius: var(--radius-xs); object-fit: cover; margin-inline: auto;" />` 
                : `
                  <div style="font-size: 13px; font-weight: 600;">Rasm faylini tanlash (JPG, PNG, WebP)</div>
                  <div style="font-size: 11px; color: var(--text-secondary); margin-top: 4px;">Tizim rasmni avtomatik WebP formatga siqadi (max 10MB)</div>
                `}
            </div>
          </div>
        </div>
      </form>
    `,
    footerHtml: `
      <button type="button" class="btn btn-outline" data-action="close">Bekor qilish</button>
      <button type="button" class="btn btn-primary" id="save-product-submit-btn">
        ${isEditing ? 'O‘zgarishlarni Saqlash' : 'Mahsulotni Yaratish'}
      </button>
    `
  });

  // Handle dropzone click & file conversion
  const dropzone = document.getElementById('admin-image-dropzone');
  const fileInput = document.getElementById('admin-file-input');
  const preview = document.getElementById('dropzone-preview');

  dropzone?.addEventListener('click', () => fileInput?.click());

  fileInput?.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (preview) {
        preview.innerHTML = `<div style="font-size: 13px; color: var(--text-secondary);">WebP ga siqilmoqda...</div>`;
      }
      try {
        uploadedImageWebP = await dbService.convertImageToWebP(file, 1200, 0.85);
        if (preview) {
          preview.innerHTML = `<img src="${uploadedImageWebP}" style="height: 120px; border-radius: var(--radius-xs); object-fit: cover; margin-inline: auto;" />`;
        }
      } catch (err) {
        console.error('Image convert error:', err);
        alert('Rasmni yuklashda xatolik yuz berdi!');
      }
    }
  });

  // Save product
  document.getElementById('save-product-submit-btn')?.addEventListener('click', () => {
    const nameUz = document.getElementById('prod-name-uz')?.value.trim();
    const nameRu = document.getElementById('prod-name-ru')?.value.trim();
    const sku = document.getElementById('prod-sku')?.value.trim();
    const categoryId = document.getElementById('prod-category')?.value;
    const gender = document.getElementById('prod-gender')?.value;
    const basePrice = parseFloat(document.getElementById('prod-base-price')?.value);
    const discountPrice = parseFloat(document.getElementById('prod-discount-price')?.value) || null;
    const descUz = document.getElementById('prod-desc-uz')?.value.trim();

    if (!nameUz || !nameRu || isNaN(basePrice)) {
      alert('Iltimos, barcha majburiy maydonlarni to‘ldiring!');
      return;
    }

    if (isEditing) {
      dbService.updateProduct(productIdToEdit, {
        name_uz: nameUz,
        name_ru: nameRu,
        sku,
        category_id: categoryId,
        gender,
        base_price: basePrice,
        discount_price: discountPrice,
        description_uz: descUz
      });
      toast.show({ message: 'Mahsulot muvaffaqiyatli yangilandi!', type: 'success' });
    } else {
      dbService.createProduct({
        name_uz: nameUz,
        name_ru: nameRu,
        sku,
        category_id: categoryId,
        gender,
        base_price: basePrice,
        discount_price: discountPrice,
        description_uz: descUz,
        image: uploadedImageWebP || 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80'
      });
      toast.show({ message: 'Yangi mahsulot katalogga qo‘shildi!', type: 'success' });
    }

    productFormModal.close();
    renderApp();
  });

  productFormModal.open();
}

/**
 * Main Render function for the entire App
 */
export function renderApp() {
  const root = document.getElementById('app-root');
  if (!root) return;

  const totals = cartService.getTotals();
  const allProducts = dbService.getAllProducts();
  const allCategories = dbService.getCategories();

  // Route 1: ADMIN PANEL
  if (state.currentRoute === 'admin') {
    if (!adminAuth.isAuthenticated()) {
      root.innerHTML = createAdminLoginView(state.adminState.loginError);
      bindAdminLoginEvents();
      return;
    }

    root.innerHTML = createAdminDashboardView({
      activeTab: state.adminState.activeTab,
      lang: state.lang
    });
    bindAdminDashboardEvents();
    return;
  }

  // Route 2: STOREFRONT (Home, Catalog, PDP, Branches, About)
  const headerHtml = createHeader({
    lang: state.lang,
    cartCount: totals.totalCount,
    activeRoute: state.currentRoute
  });

  let mainContentHtml = '';

  if (state.currentRoute === 'home') {
    mainContentHtml = createLandingPage({
      products: allProducts,
      categories: allCategories,
      lang: state.lang
    });
  } else if (state.currentRoute === 'catalog') {
    const filteredProducts = filterAndSortProducts(allProducts, state.filterCriteria, state.lang);
    mainContentHtml = createHomePage({
      products: filteredProducts,
      categories: allCategories,
      lang: state.lang,
      filterCriteria: state.filterCriteria,
      totalUnfilteredCount: allProducts.length
    });
  } else if (state.currentRoute === 'pdp') {
    const product = allProducts.find(p => p.id === state.selectedProductId) || allProducts[0];
    mainContentHtml = createPDPPage({
      product,
      allProducts,
      lang: state.lang,
      activeVariantIndex: state.pdpState.activeVariantIndex,
      activeImageIndex: state.pdpState.activeImageIndex,
      selectedSize: state.pdpState.selectedSize,
      quantity: state.pdpState.quantity
    });
  } else if (state.currentRoute === 'branches') {
    mainContentHtml = createBranchesPage({
      branches: branchesData,
      lang: state.lang,
      activeBranchId: state.selectedBranchId
    });
  } else if (state.currentRoute === 'about') {
    const isUz = state.lang === 'uz';
    mainContentHtml = `
      <div class="container" style="padding-block: 60px;">
        <div style="max-width: 800px; margin-inline: auto;">
          <span class="badge badge-outline" style="margin-bottom: 12px;">${t('navAbout', state.lang)}</span>
          <h1 style="font-size: clamp(2rem, 4vw, 3rem); margin-bottom: 24px; text-transform: uppercase;">
            ${isUz ? 'ISLOMBEK ATELIER Falsafasi' : 'Философия ISLOMBEK ATELIER'}
          </h1>
          <p style="font-size: 16px; line-height: 1.8; color: var(--text-secondary); margin-bottom: 20px;">
            ${t('brandBio', state.lang)}
          </p>
          <div style="margin-top: 32px;">
            <button class="btn btn-primary" data-route="catalog">${isUz ? 'Katalogga o‘tish' : 'В каталог'}</button>
          </div>
        </div>
      </div>
    `;
  } else if (state.currentRoute === 'checkout') {
    mainContentHtml = createCheckoutPage({
      cartItems: cartService.getItems(),
      formData: state.checkoutForm,
      lang: state.lang
    });
  } else if (state.currentRoute === 'order-success') {
    const orders = dbService.getAllOrders();
    const orderToDisplay = state.lastCompletedOrder || orders[0] || {
      order_number: 'ORD-2026-0000',
      customer_name: 'Mijoz',
      customer_phone: '+998 90 000 00 00',
      delivery_type: 'delivery',
      payment_method: 'click',
      payment_status: 'paid',
      total_amount: 0,
      items: []
    };
    mainContentHtml = createOrderSuccessPage({
      order: orderToDisplay,
      lang: state.lang
    });
  }

  const footerHtml = createFooter({ lang: state.lang });

  root.innerHTML = `
    ${headerHtml}
    <main id="main-content">${mainContentHtml}</main>
    ${footerHtml}
  `;

  bindAppEventListeners();
  updateCartDrawerUI();
  updateFilterDrawerUI();
  updateMobileNavDrawerUI();
}

/**
 * Event Listeners for Storefront
 */
function bindAppEventListeners() {
  const root = document.getElementById('app-root');
  if (!root) return;

  const allProducts = dbService.getAllProducts();

  // Navigation & Route links
  root.querySelectorAll('[data-route]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const route = e.currentTarget.dataset.route;
      state.currentRoute = route;
      window.location.hash = route;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderApp();
    });
  });

  // Language switch button
  document.getElementById('header-lang-btn')?.addEventListener('click', () => {
    const newLang = state.lang === 'uz' ? 'ru' : 'uz';
    state.lang = newLang;
    saveLang(newLang);
    initModalsAndDrawers();
    renderApp();
  });

  // Cart button
  document.getElementById('header-cart-btn')?.addEventListener('click', () => {
    cartDrawer.open();
  });

  // Search button in header
  document.getElementById('header-search-btn')?.addEventListener('click', () => {
    if (state.currentRoute !== 'catalog') {
      state.currentRoute = 'catalog';
      window.location.hash = 'catalog';
      renderApp();
    }
    const input = document.getElementById('catalog-search-input');
    if (input) input.focus();
  });

  // Burger menu
  document.getElementById('burger-menu-trigger')?.addEventListener('click', () => {
    mobileNavDrawer.open();
  });

  // Size guide trigger in footer
  document.getElementById('footer-size-guide-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    sizeGuideModal.open();
  });

  // Footer category links
  root.querySelectorAll('.footer-link[data-category]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      state.filterCriteria.category = e.currentTarget.dataset.category;
      state.tempFilterCriteria.category = e.currentTarget.dataset.category;
      state.currentRoute = 'catalog';
      window.location.hash = 'catalog';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderApp();
    });
  });

  const bindProductGridInteractions = (gridEl) => {
    if (!gridEl) return;
    initProductCardInteractions(gridEl, {
      products: allProducts,
      lang: state.lang,
      onQuickAdd: handleQuickAddModal,
      onToggleWishlist: (prodId) => {
        const isAdded = wishlistService.toggle(prodId);
        toast.show({
          message: isAdded ? t('wishlistAdded', state.lang) : t('wishlistRemoved', state.lang),
          type: isAdded ? 'rating' : 'success'
        });
        return isAdded;
      },
      onSelectProduct: (product) => {
        state.selectedProductId = product.id;
        state.pdpState.activeVariantIndex = 0;
        state.pdpState.activeImageIndex = 0;
        state.pdpState.selectedSize = null;
        state.pdpState.quantity = 1;
        state.currentRoute = 'pdp';
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderApp();
      }
    });
  };

  // --- Home Landing Page ---
  if (state.currentRoute === 'home') {
    bindProductGridInteractions(document.getElementById('home-featured-grid'));

    root.querySelectorAll('.home-category-card[data-category]').forEach(card => {
      card.addEventListener('click', (e) => {
        const catId = e.currentTarget.dataset.category;
        state.filterCriteria.category = catId;
        state.tempFilterCriteria.category = catId;
        state.currentRoute = 'catalog';
        window.location.hash = 'catalog';
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderApp();
      });
    });
  }

  // --- Catalog Page ---
  if (state.currentRoute === 'catalog') {
    root.querySelectorAll('.category-tab-btn').forEach(tab => {
      tab.addEventListener('click', (e) => {
        const catId = e.currentTarget.dataset.categoryId;
        state.filterCriteria.category = catId;
        state.tempFilterCriteria.category = catId;
        renderApp();
      });
    });

    const searchInput = document.getElementById('catalog-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.filterCriteria.searchQuery = e.target.value;
        state.tempFilterCriteria.searchQuery = e.target.value;
        const grid = document.getElementById('home-product-grid');
        if (grid) {
          const filtered = filterAndSortProducts(allProducts, state.filterCriteria, state.lang);
          grid.innerHTML = filtered.length > 0 
            ? filtered.map(prod => createProductCard({
                product: prod,
                lang: state.lang,
                isWishlisted: wishlistService.isWishlisted(prod.id)
              })).join('')
            : `<div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-secondary);">${t('noProductsFound', state.lang)}</div>`;
        }
      });
    }

    document.getElementById('clear-search-btn')?.addEventListener('click', () => {
      state.filterCriteria.searchQuery = '';
      state.tempFilterCriteria.searchQuery = '';
      renderApp();
    });

    document.getElementById('catalog-sort-select')?.addEventListener('change', (e) => {
      state.filterCriteria.sortBy = e.target.value;
      state.tempFilterCriteria.sortBy = e.target.value;
      renderApp();
    });

    document.getElementById('home-filter-btn')?.addEventListener('click', () => {
      state.tempFilterCriteria = {
        ...state.filterCriteria,
        sizes: [...state.filterCriteria.sizes]
      };
      updateFilterDrawerUI();
      filterDrawer.open();
    });

    root.querySelectorAll('.remove-chip-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const chipType = e.currentTarget.dataset.chipType;
        if (chipType === 'category') state.filterCriteria.category = 'all';
        if (chipType === 'gender') state.filterCriteria.gender = 'all';
        if (chipType === 'sizes') state.filterCriteria.sizes = [];
        if (chipType === 'price') {
          state.filterCriteria.priceMin = null;
          state.filterCriteria.priceMax = null;
        }
        state.tempFilterCriteria = { ...state.filterCriteria, sizes: [...state.filterCriteria.sizes] };
        renderApp();
      });
    });

    document.getElementById('clear-all-chips-btn')?.addEventListener('click', () => {
      state.filterCriteria = { ...DEFAULT_FILTER_CRITERIA, sizes: [] };
      state.tempFilterCriteria = { ...DEFAULT_FILTER_CRITERIA, sizes: [] };
      renderApp();
    });

    document.getElementById('reset-filters-btn')?.addEventListener('click', () => {
      state.filterCriteria = { ...DEFAULT_FILTER_CRITERIA, sizes: [] };
      state.tempFilterCriteria = { ...DEFAULT_FILTER_CRITERIA, sizes: [] };
      renderApp();
    });

    document.getElementById('banner-explore-btn')?.addEventListener('click', () => {
      state.filterCriteria = { ...DEFAULT_FILTER_CRITERIA, sizes: [] };
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderApp();
    });

    bindProductGridInteractions(document.getElementById('home-product-grid'));
  }

  // --- PDP Page ---
  if (state.currentRoute === 'pdp') {
    const product = allProducts.find(p => p.id === state.selectedProductId) || allProducts[0];

    root.querySelectorAll('.pdp-thumb-item').forEach(thumb => {
      thumb.addEventListener('click', (e) => {
        const idx = parseInt(e.currentTarget.dataset.thumbIdx, 10);
        state.pdpState.activeImageIndex = idx;
        const mainImg = document.getElementById('pdp-main-img');
        const variant = product.variants[state.pdpState.activeVariantIndex] || product.variants[0];
        if (mainImg && variant.images[idx]) {
          mainImg.src = variant.images[idx];
        }
        root.querySelectorAll('.pdp-thumb-item').forEach((t, i) => {
          t.classList.toggle('is-active', i === idx);
        });
      });
    });

    root.querySelectorAll('.pdp-swatch-item').forEach(swatch => {
      swatch.addEventListener('click', (e) => {
        const vIdx = parseInt(e.currentTarget.dataset.variantIdx, 10);
        state.pdpState.activeVariantIndex = vIdx;
        state.pdpState.activeImageIndex = 0;
        state.pdpState.selectedSize = null;
        renderApp();
      });
    });

    root.querySelectorAll('#pdp-sizes-container .size-chip:not(:disabled)').forEach(chip => {
      chip.addEventListener('click', (e) => {
        const size = e.currentTarget.dataset.size;
        state.pdpState.selectedSize = size;
        root.querySelectorAll('#pdp-sizes-container .size-chip').forEach(c => c.classList.remove('is-active'));
        e.currentTarget.classList.add('is-active');
        const addBtn = document.getElementById('pdp-add-to-cart-btn');
        if (addBtn) addBtn.dataset.size = size;
      });
    });

    root.querySelector('.pdp-info [data-action="wishlist"]')?.addEventListener('click', () => {
      const isAdded = wishlistService.toggle(product.id);
      const btn = root.querySelector('.pdp-info [data-action="wishlist"]');
      if (btn) {
        btn.classList.toggle('is-active', isAdded);
        btn.innerHTML = Icons.heart(18, '', isAdded);
        btn.style.color = isAdded ? 'var(--status-sale)' : 'var(--text-primary)';
      }
      toast.show({
        message: isAdded ? t('wishlistAdded', state.lang) : t('wishlistRemoved', state.lang),
        type: isAdded ? 'rating' : 'success'
      });
    });

    document.getElementById('pdp-size-guide-trigger')?.addEventListener('click', () => {
      sizeGuideModal.open();
    });

    const qtyDisplay = document.getElementById('pdp-qty-display');
    document.getElementById('pdp-qty-minus')?.addEventListener('click', () => {
      if (state.pdpState.quantity > 1) {
        state.pdpState.quantity -= 1;
        if (qtyDisplay) qtyDisplay.textContent = state.pdpState.quantity;
      }
    });
    document.getElementById('pdp-qty-plus')?.addEventListener('click', () => {
      state.pdpState.quantity += 1;
      if (qtyDisplay) qtyDisplay.textContent = state.pdpState.quantity;
    });

    document.getElementById('pdp-add-to-cart-btn')?.addEventListener('click', () => {
      const variant = product.variants[state.pdpState.activeVariantIndex] || product.variants[0];
      const availableSize = state.pdpState.selectedSize || (variant.sizes.find(s => s.stock_qty > 0)?.size || 'M');
      const price = product.discount_price || product.base_price;

      cartService.addItem({
        productId: product.id,
        variantIndex: state.pdpState.activeVariantIndex,
        size: availableSize,
        quantity: state.pdpState.quantity,
        price
      });

      const name = state.lang === 'uz' ? product.name_uz : product.name_ru;
      toast.show({
        message: `${name} (${availableSize}) ${t('itemAddedToCart', state.lang)}`,
        type: 'success',
        actionText: t('viewCart', state.lang),
        onAction: () => cartDrawer.open()
      });
    });

    document.getElementById('pdp-telegram-order-btn')?.addEventListener('click', () => {
      const variant = product.variants[state.pdpState.activeVariantIndex] || product.variants[0];
      const isUz = state.lang === 'uz';
      const availableSize = state.pdpState.selectedSize || (variant.sizes.find(s => s.stock_qty > 0)?.size || 'M');
      const text = encodeURIComponent(
        `Assalomu alaykum! Men kiyim buyurtma qilmoqchiman:\n` +
        `Mahsulot: ${isUz ? product.name_uz : product.name_ru}\n` +
        `Rang: ${isUz ? variant.color_name_uz : variant.color_name_ru}\n` +
        `O'lcham: ${availableSize}\n` +
        `Soni: ${state.pdpState.quantity} dona\n` +
        `Narxi: ${formatPrice((product.discount_price || product.base_price) * state.pdpState.quantity, state.lang)}`
      );
      window.open(`https://t.me/islombekAdminKiyimbot?text=${text}`, '_blank');
    });

    const relatedGrid = document.getElementById('related-product-grid');
    if (relatedGrid) {
      initProductCardInteractions(relatedGrid, {
        products: allProducts,
        lang: state.lang,
        onQuickAdd: handleQuickAddModal,
        onToggleWishlist: (prodId) => {
          const isAdded = wishlistService.toggle(prodId);
          toast.show({
            message: isAdded ? t('wishlistAdded', state.lang) : t('wishlistRemoved', state.lang),
            type: isAdded ? 'rating' : 'success'
          });
          return isAdded;
        },
        onSelectProduct: (p) => {
          state.selectedProductId = p.id;
          state.pdpState.activeVariantIndex = 0;
          state.pdpState.activeImageIndex = 0;
          state.pdpState.selectedSize = null;
          state.pdpState.quantity = 1;
          window.scrollTo({ top: 0, behavior: 'smooth' });
          renderApp();
        }
      });
    }
  }

  // --- Branches Page ---
  if (state.currentRoute === 'branches') {
    root.querySelectorAll('.branch-card, .select-branch-map-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const branchId = e.currentTarget.dataset.branchId;
        if (branchId) {
          state.selectedBranchId = branchId;
          const branch = branchesData.find(b => b.id === branchId);
          const mapIframe = document.querySelector('.branch-map-iframe');
          if (mapIframe && branch) {
            mapIframe.src = branch.map_url;
          }
          root.querySelectorAll('.branch-card').forEach(c => {
            c.classList.toggle('is-active', c.dataset.branchId === branchId);
          });
        }
      });
    });
  }

  // --- Checkout Page Events ---
  if (state.currentRoute === 'checkout') {
    const checkoutFormEl = document.getElementById('checkout-main-form');

    // Inputs sync with state
    const nameInput = document.getElementById('checkout-name');
    const phoneInput = document.getElementById('checkout-phone');
    const notesInput = document.getElementById('checkout-notes');
    const addressInput = document.getElementById('checkout-address');

    nameInput?.addEventListener('input', (e) => {
      state.checkoutForm.customer_name = e.target.value;
    });
    phoneInput?.addEventListener('input', (e) => {
      state.checkoutForm.customer_phone = e.target.value;
    });
    notesInput?.addEventListener('input', (e) => {
      state.checkoutForm.notes = e.target.value;
    });
    addressInput?.addEventListener('input', (e) => {
      state.checkoutForm.address = e.target.value;
    });

    // Delivery type change
    root.querySelectorAll('input[name="delivery_type"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        state.checkoutForm.delivery_type = e.target.value;
        renderApp();
      });
    });

    // Pickup branch change
    root.querySelectorAll('input[name="pickup_branch"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        state.checkoutForm.branch_id = e.target.value;
      });
    });

    // Payment method change
    root.querySelectorAll('input[name="payment_method"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        state.checkoutForm.payment_method = e.target.value;
        root.querySelectorAll('.payment-method-card').forEach(card => {
          const input = card.querySelector('input[type="radio"]');
          card.classList.toggle('is-active', input && input.value === e.target.value);
        });
      });
    });

    // Checkout submission
    checkoutFormEl?.addEventListener('submit', (e) => {
      e.preventDefault();
      const cartItems = cartService.getItems();
      if (cartItems.length === 0) {
        toast.show({
          message: state.lang === 'uz' ? 'Savatchangiz bo‘sh!' : 'Ваша корзина пуста!',
          type: 'error'
        });
        return;
      }

      const name = nameInput?.value.trim() || state.checkoutForm.customer_name;
      const phone = phoneInput?.value.trim() || state.checkoutForm.customer_phone;
      const notes = notesInput?.value.trim() || state.checkoutForm.notes;
      const address = addressInput?.value.trim() || state.checkoutForm.address;
      const deliveryType = state.checkoutForm.delivery_type || 'delivery';
      const branchId = state.checkoutForm.branch_id || 'branch-1';
      const paymentMethod = state.checkoutForm.payment_method || 'click';

      if (!name || !phone) {
        toast.show({
          message: state.lang === 'uz' ? 'Iltimos, ismingiz va telefoningizni to‘liq kiriting' : 'Пожалуйста, укажите имя и телефон',
          type: 'error'
        });
        return;
      }

      if (deliveryType === 'delivery' && !address) {
        toast.show({
          message: state.lang === 'uz' ? 'Iltimos, yetkazib berish manzilini kiriting' : 'Пожалуйста, укажите адрес доставки',
          type: 'error'
        });
        return;
      }

      const isCourier = deliveryType === 'delivery';
      const totals = cartService.getTotals();
      const subtotal = totals.totalAmount;
      const deliveryFee = isCourier ? (subtotal >= 500000 ? 0 : 30000) : 0;
      const grandTotal = subtotal + deliveryFee;

      const orderItems = cartItems.map(item => {
        const prod = allProducts.find(p => p.id === item.productId);
        const variant = prod?.variants[item.variantIndex] || prod?.variants[0];
        return {
          product_id: item.productId,
          variantIndex: item.variantIndex,
          product_name: prod ? (state.lang === 'uz' ? prod.name_uz : prod.name_ru) : 'Kiyim',
          color_name: variant ? (state.lang === 'uz' ? variant.color_name_uz : variant.color_name_ru) : '',
          size: item.size,
          quantity: item.quantity,
          unit_price: item.price || prod?.discount_price || prod?.base_price || 0
        };
      });

      const newOrder = dbService.createOrder({
        customer_name: name,
        customer_phone: phone,
        delivery_type: deliveryType,
        branch_id: deliveryType === 'pickup' ? branchId : null,
        address: deliveryType === 'delivery' ? address : '',
        notes,
        payment_method: paymentMethod,
        payment_status: 'pending',
        subtotal,
        delivery_fee: deliveryFee,
        total_amount: grandTotal,
        items: orderItems
      });

      // Send real-time order alert directly to Admin Telegram Bot (@islombekAdminKiyimbot)
      sendOrderToTelegramBot(newOrder, state.lang).catch(err => {
        console.error('[Telegram Bot Alert Error]:', err);
      });

      // Flow based on payment method
      if (paymentMethod === 'click' || paymentMethod === 'payme') {
        const modalContent = createPaymentGatewayModalContent({
          order: newOrder,
          provider: paymentMethod,
          lang: state.lang
        });

        paymentGatewayModal.setContent(modalContent);
        paymentGatewayModal.open();

        const confirmBtn = document.getElementById('gateway-confirm-pay-btn');
        if (confirmBtn) {
          confirmBtn.onclick = () => {
            const trxId = `TRX-${Date.now()}`;
            confirmPayment(newOrder.id, paymentMethod, trxId);
            newOrder.payment_status = 'paid';
            newOrder.order_status = 'confirmed';
            
            // Send payment confirmation update to Admin Telegram Bot
            sendPaymentNotificationToTelegramBot(newOrder, paymentMethod, trxId, state.lang).catch(err => {
              console.error('[Telegram Payment Alert Error]:', err);
            });

            cartService.clear();
            paymentGatewayModal.close();
            state.lastCompletedOrder = newOrder;
            state.currentRoute = 'order-success';
            window.location.hash = 'order-success';
            toast.show({
              message: state.lang === 'uz' ? 'To‘lov muvaffaqiyatli amalga oshirildi!' : 'Оплата успешно завершена!',
              type: 'success'
            });
            window.scrollTo({ top: 0, behavior: 'smooth' });
            renderApp();
          };
        }
      } else if (paymentMethod === 'telegram') {
        cartService.clear();
        state.lastCompletedOrder = newOrder;
        const tgUrl = getTelegramShareUrl(newOrder, state.lang);
        window.open(tgUrl, '_blank');
        state.currentRoute = 'order-success';
        window.location.hash = 'order-success';
        toast.show({
          message: state.lang === 'uz' ? 'Buyurtma qabul qilindi! Telegram chat ochildi.' : 'Заказ принят! Открыт диалог в Telegram.',
          type: 'success'
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderApp();
      } else {
        // Cash on delivery
        cartService.clear();
        state.lastCompletedOrder = newOrder;
        state.currentRoute = 'order-success';
        window.location.hash = 'order-success';
        toast.show({
          message: state.lang === 'uz' ? 'Buyurtmangiz muvaffaqiyatli qabul qilindi!' : 'Ваш заказ успешно принят!',
          type: 'success'
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderApp();
      }
    });
  }

  // --- Order Success Page Events ---
  if (state.currentRoute === 'order-success') {
    const tgBtn = document.getElementById('success-open-telegram-btn');
    if (tgBtn && state.lastCompletedOrder) {
      tgBtn.onclick = () => {
        const tgUrl = getTelegramShareUrl(state.lastCompletedOrder, state.lang);
        window.open(tgUrl, '_blank');
        tgBtn.textContent = state.lang === 'ru' ? 'Отправлено!' : 'Yuborildi!';
        tgBtn.style.color = 'var(--status-success)';
        tgBtn.style.borderColor = 'var(--status-success)';
      };
    }
  }
}

/**
 * Event Listeners for Admin Login Screen
 */
function bindAdminLoginEvents() {
  const form = document.getElementById('admin-login-form');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('admin-username')?.value;
    const pass = document.getElementById('admin-password')?.value;

    const res = adminAuth.login(user, pass);
    if (res.success) {
      state.adminState.loginError = '';
      state.adminState.activeTab = 'dashboard';
      toast.show({ message: `Hush kelibsiz, ${res.user.fullName}!`, type: 'success' });
      renderApp();
    } else {
      state.adminState.loginError = res.error;
      renderApp();
    }
  });

  document.querySelectorAll('[data-route]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      state.currentRoute = e.currentTarget.dataset.route;
      window.location.hash = state.currentRoute;
      renderApp();
    });
  });
}

/**
 * Event Listeners for Admin Dashboard
 */
function bindAdminDashboardEvents() {
  const root = document.getElementById('app-root');
  if (!root) return;

  // Tabs
  root.querySelectorAll('[data-admin-tab]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      state.adminState.activeTab = e.currentTarget.dataset.adminTab;
      renderApp();
    });
  });

  // Logout
  document.getElementById('admin-logout-btn')?.addEventListener('click', () => {
    adminAuth.logout();
    toast.show({ message: 'Tizimdan chiqildi', type: 'success' });
    renderApp();
  });

  // Open Add Product Modal
  document.getElementById('open-add-product-modal-btn')?.addEventListener('click', () => {
    handleOpenProductFormModal(null);
  });

  // Edit Product Buttons
  root.querySelectorAll('.edit-prod-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const prodId = e.currentTarget.dataset.prodId;
      handleOpenProductFormModal(prodId);
    });
  });

  // Delete Product Buttons
  root.querySelectorAll('.delete-prod-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const prodId = e.currentTarget.dataset.prodId;
      if (confirm('Rostdan ham ushbu mahsulotni o‘chirmoqchimisiz?')) {
        dbService.deleteProduct(prodId);
        toast.show({ message: 'Mahsulot o‘chirildi', type: 'success' });
        renderApp();
      }
    });
  });

  // Admin Product Live Search
  const searchInput = document.getElementById('admin-product-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      const rows = root.querySelectorAll('#admin-products-table tbody tr');
      rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(q) ? '' : 'none';
      });
    });
  }

  // Stock Adjust Buttons (+1 / -1)
  root.querySelectorAll('.stock-adjust-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const prodId = e.currentTarget.dataset.prodId;
      const varIdx = parseInt(e.currentTarget.dataset.varIdx, 10);
      const size = e.currentTarget.dataset.size;
      const action = e.currentTarget.dataset.action;

      const products = dbService.getAllProducts();
      const prod = products.find(p => p.id === prodId);
      if (prod && prod.variants[varIdx]) {
        const szObj = prod.variants[varIdx].sizes.find(s => s.size === size);
        if (szObj) {
          if (action === 'increase') szObj.stock_qty += 1;
          if (action === 'decrease' && szObj.stock_qty > 0) szObj.stock_qty -= 1;
          dbService.saveAllProducts(products);
          renderApp();
        }
      }
    });
  });

  // Stock input direct change
  root.querySelectorAll('.stock-qty-input').forEach(input => {
    input.addEventListener('change', (e) => {
      const prodId = e.currentTarget.dataset.prodId;
      const varIdx = parseInt(e.currentTarget.dataset.varIdx, 10);
      const size = e.currentTarget.dataset.size;
      const newQty = parseInt(e.target.value, 10);

      if (!isNaN(newQty) && newQty >= 0) {
        const products = dbService.getAllProducts();
        const prod = products.find(p => p.id === prodId);
        if (prod && prod.variants[varIdx]) {
          const szObj = prod.variants[varIdx].sizes.find(s => s.size === size);
          if (szObj) {
            szObj.stock_qty = newQty;
            dbService.saveAllProducts(products);
            renderApp();
          }
        }
      }
    });
  });

  // Orders Status Dropdowns
  root.querySelectorAll('.order-status-select').forEach(sel => {
    sel.addEventListener('change', (e) => {
      const orderId = e.currentTarget.dataset.orderId;
      const newStatus = e.target.value;
      dbService.updateOrderStatus(orderId, newStatus, null);
      toast.show({ message: `Buyurtma statusi o‘zgartirildi: ${newStatus}`, type: 'success' });
    });
  });

  // Orders Payment Status Dropdowns
  root.querySelectorAll('.order-payment-status-select').forEach(sel => {
    sel.addEventListener('change', (e) => {
      const orderId = e.currentTarget.dataset.orderId;
      const newPayment = e.target.value;
      dbService.updateOrderStatus(orderId, null, newPayment);
      toast.show({ message: `To‘lov holati yangilandi: ${newPayment}`, type: 'success' });
    });
  });
}

// Subscribe to cart changes
cartService.subscribe(() => {
  updateCartDrawerUI();
});

// Subscribe to database changes (when admin adds/edits product or updates stock)
dbService.subscribe(() => {
  // Automatically sync
});

// Listen to browser hash changes (e.g. back button or direct link to #admin)
window.addEventListener('hashchange', () => {
  const hash = window.location.hash.replace('#', '');
  if (hash) {
    state.currentRoute = hash;
    renderApp();
  }
});

// Initial Boot
initModalsAndDrawers();
renderApp();
