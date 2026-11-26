import mockData from '../data/mock-products.json';
import {
  Icons,
  createButton,
  createBadge,
  Modal,
  Drawer,
  createProductCard,
  initProductCardInteractions,
  formatPrice
} from '../components/index.js';

let currentLang = 'uz';

// Elements
const productsContainer = document.getElementById('products-container');
const langToggleBtn = document.getElementById('lang-toggle-btn');
const currentLangText = document.getElementById('current-lang-text');

// 1. Populate Demo Buttons and Badges
const btnQuickAddDemo = document.getElementById('btn-quick-add-demo');
if (btnQuickAddDemo) {
  btnQuickAddDemo.innerHTML = `
    <button class="btn-quick-add" title="Quick Add Demo">
      ${Icons.shoppingBag(18)}
    </button>
  `;
}

const btnWithIcon = document.getElementById('btn-with-icon-demo');
if (btnWithIcon) {
  btnWithIcon.innerHTML = `${Icons.shoppingBag(18)} Savatchaga Qo‘shish`;
}

const btnTelegram = document.getElementById('btn-telegram-demo');
if (btnTelegram) {
  btnTelegram.innerHTML = `${Icons.send(18)} Telegram orqali buyurtma`;
}

const badgeRating = document.getElementById('badge-rating-demo');
if (badgeRating) {
  badgeRating.innerHTML = `${Icons.star(12)} 4.9 (48)`;
}

// 2. Modals and Drawers Setup
const sizeGuideModal = new Modal({
  id: 'size-guide-modal',
  title: 'O‘lchamlar Jadvali (Size Guide)',
  bodyHtml: `
    <div style="font-size: 14px; line-height: 1.6;">
      <p style="margin-bottom: 16px;">O‘zingizga mos o‘lchamni aniqlash uchun quyidagi tana parametrlaridan foydalaning (sm):</p>
      <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 13px;">
        <thead>
          <tr style="border-bottom: 2px solid var(--border-subtle); background-color: var(--bg-surface-elevated);">
            <th style="padding: 10px 12px;">O‘lcham</th>
            <th style="padding: 10px 12px;">Ko‘krak aylanasi</th>
            <th style="padding: 10px 12px;">Bel aylanasi</th>
            <th style="padding: 10px 12px;">Bo‘y (sm)</th>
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
      <p style="margin-top: 16px; font-size: 12px; color: var(--text-muted);">
        * Agar o‘lchamingiz oraliqda bo‘lsa, erkin kiyish (oversize) uchun kattaroq o‘lchamni tanlashni tavsiya qilamiz.
      </p>
    </div>
  `,
  footerHtml: `
    <button class="btn btn-primary" data-action="close">Tushunarli</button>
  `
});

const quickAddModal = new Modal({
  id: 'quick-add-modal',
  title: 'O‘lchamni Tanlang',
  bodyHtml: '',
  footerHtml: ''
});

// Cart Drawer
const cartDrawer = new Drawer({
  id: 'cart-drawer',
  direction: 'right',
  title: 'Savatcha (2)',
  bodyHtml: `
    <div style="display: flex; flex-direction: column; gap: 16px;">
      <!-- Item 1 -->
      <div style="display: flex; gap: 14px; padding-bottom: 16px; border-bottom: 1px solid var(--border-light);">
        <img src="https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=200&q=80" style="width: 72px; height: 96px; object-fit: cover; border-radius: var(--radius-sm);" alt="item" />
        <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
              <h4 style="font-size: 14px; font-weight: 600;">Oversize Heavy Qalin Xudi</h4>
              <button style="color: var(--text-muted); cursor: pointer;" aria-label="O‘chirish">${Icons.trash(16)}</button>
            </div>
            <div style="font-size: 12px; color: var(--text-secondary); margin-top: 4px;">Rang: Bej / O‘lcham: L</div>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px;">
            <div style="display: flex; align-items: center; border: 1px solid var(--border-subtle); border-radius: var(--radius-xs);">
              <button style="padding: 4px 8px; cursor: pointer;">${Icons.minus(12)}</button>
              <span style="padding: 0 8px; font-size: 13px; font-weight: 600;">1</span>
              <button style="padding: 4px 8px; cursor: pointer;">${Icons.plus(12)}</button>
            </div>
            <span style="font-size: 14px; font-weight: 600;">420 000 so‘m</span>
          </div>
        </div>
      </div>

      <!-- Item 2 -->
      <div style="display: flex; gap: 14px; padding-bottom: 16px; border-bottom: 1px solid var(--border-light);">
        <img src="https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=200&q=80" style="width: 72px; height: 96px; object-fit: cover; border-radius: var(--radius-sm);" alt="item" />
        <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
              <h4 style="font-size: 14px; font-weight: 600;">Minimal Box Fit Futbolka</h4>
              <button style="color: var(--text-muted); cursor: pointer;" aria-label="O‘chirish">${Icons.trash(16)}</button>
            </div>
            <div style="font-size: 12px; color: var(--text-secondary); margin-top: 4px;">Rang: Sutrang Oq / O‘lcham: M</div>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px;">
            <div style="display: flex; align-items: center; border: 1px solid var(--border-subtle); border-radius: var(--radius-xs);">
              <button style="padding: 4px 8px; cursor: pointer;">${Icons.minus(12)}</button>
              <span style="padding: 0 8px; font-size: 13px; font-weight: 600;">2</span>
              <button style="padding: 4px 8px; cursor: pointer;">${Icons.plus(12)}</button>
            </div>
            <span style="font-size: 14px; font-weight: 600;">520 000 so‘m</span>
          </div>
        </div>
      </div>
    </div>
  `,
  footerHtml: `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <span style="font-size: 15px; color: var(--text-secondary);">Jami summa:</span>
      <span style="font-size: 18px; font-weight: 700;">940 000 so‘m</span>
    </div>
    <div style="display: flex; flex-direction: column; gap: 8px;">
      <button class="btn btn-primary btn-full">Buyurtma berish (Checkout)</button>
      <button class="btn btn-outline btn-full" style="color: #0088cc; border-color: #0088cc;">
        ${Icons.send(18)} Telegram orqali xarid
      </button>
    </div>
  `
});

// Filter Drawer
const filterDrawer = new Drawer({
  id: 'filter-drawer',
  direction: 'left',
  title: 'Filtrlar (Filter Drawer)',
  bodyHtml: `
    <div style="display: flex; flex-direction: column; gap: 24px;">
      <!-- Gender -->
      <div>
        <h4 style="font-size: 14px; font-weight: 600; text-transform: uppercase; margin-bottom: 10px;">Jins</h4>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-outline btn-sm is-active" style="background-color: var(--text-primary); color: white;">Barchasi</button>
          <button class="btn btn-outline btn-sm">Erkaklar</button>
          <button class="btn btn-outline btn-sm">Ayollar</button>
        </div>
      </div>

      <!-- Categories -->
      <div>
        <h4 style="font-size: 14px; font-weight: 600; text-transform: uppercase; margin-bottom: 10px;">Kategoriyalar</h4>
        <div style="display: flex; flex-direction: column; gap: 8px; font-size: 14px;">
          <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
            <input type="checkbox" checked /> Xudilar va Sviterlar (58)
          </label>
          <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
            <input type="checkbox" checked /> Futbolkalar va Tops (120)
          </label>
          <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
            <input type="checkbox" /> Kurtkalar va Trench (42)
          </label>
          <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
            <input type="checkbox" /> Shimlar va Djinsi (84)
          </label>
        </div>
      </div>

      <!-- Sizes -->
      <div>
        <h4 style="font-size: 14px; font-weight: 600; text-transform: uppercase; margin-bottom: 10px;">O‘lcham</h4>
        <div class="size-chips">
          <button class="size-chip is-active">S</button>
          <button class="size-chip">M</button>
          <button class="size-chip">L</button>
          <button class="size-chip">XL</button>
          <button class="size-chip" disabled>2XL</button>
        </div>
      </div>
    </div>
  `,
  footerHtml: `
    <div style="display: flex; gap: 10px;">
      <button class="btn btn-outline" style="flex: 1;" data-action="close">Tozalash</button>
      <button class="btn btn-primary" style="flex: 2;" data-action="close">Filtrlarni qo‘llash</button>
    </div>
  `
});

// Event Listeners for UI triggers
document.getElementById('open-size-modal-btn')?.addEventListener('click', () => {
  sizeGuideModal.open();
});

document.getElementById('open-cart-drawer-btn')?.addEventListener('click', () => {
  cartDrawer.open();
});

document.getElementById('open-filter-drawer-btn')?.addEventListener('click', () => {
  filterDrawer.open();
});

// Quick Add handler
function handleQuickAdd({ product, variantIndex }) {
  const isUz = currentLang === 'uz';
  const variant = product.variants[variantIndex] || product.variants[0];
  const name = isUz ? product.name_uz : product.name_ru;
  const colorName = isUz ? variant.color_name_uz : variant.color_name_ru;
  const price = product.discount_price || product.base_price;

  quickAddModal.setContent({
    title: isUz ? 'Savatchaga tezkor qo‘shish' : 'Быстрое добавление',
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
            ${formatPrice(price, currentLang)}
          </div>
        </div>
      </div>

      <div style="margin-bottom: 12px;">
        <div style="font-size: 13px; font-weight: 600; margin-bottom: 8px;">
          ${isUz ? 'Mavjud o‘lchamlardan birini tanlang:' : 'Выберите доступный размер:'}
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
      <button class="btn btn-outline" data-action="close">${isUz ? 'Bekor qilish' : 'Отмена'}</button>
      <button class="btn btn-primary" id="confirm-add-to-cart-btn" disabled>
        ${Icons.shoppingBag(18)} ${isUz ? 'Savatchaga solish' : 'В корзину'}
      </button>
    `
  });

  // Enable size selection inside quick add modal
  const sizeChips = document.querySelectorAll('#quick-add-sizes .size-chip:not(:disabled)');
  const confirmBtn = document.getElementById('confirm-add-to-cart-btn');
  let selectedSize = null;

  sizeChips.forEach(chip => {
    chip.addEventListener('click', () => {
      sizeChips.forEach(c => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      selectedSize = chip.dataset.size;
      if (confirmBtn) {
        confirmBtn.removeAttribute('disabled');
      }
    });
  });

  confirmBtn?.addEventListener('click', () => {
    quickAddModal.close();
    // Automatically open Cart Drawer to show feedback
    cartDrawer.open();
  });

  quickAddModal.open();
}

// 3. Render Product Grid
function renderProducts() {
  if (!productsContainer) return;

  // We display the first 8 products for the showcase
  const showcaseList = mockData.products.slice(0, 8);
  productsContainer.innerHTML = showcaseList.map(prod => {
    return createProductCard({
      product: prod,
      lang: currentLang,
      activeVariantIndex: 0
    });
  }).join('');
}

// Initial Render
renderProducts();

// Bind Product Card Interactions
initProductCardInteractions(productsContainer, {
  products: mockData.products,
  lang: currentLang,
  onQuickAdd: handleQuickAdd,
  onSelectProduct: (product) => {
    alert(`PDP sahifasiga o‘tish: ${currentLang === 'uz' ? product.name_uz : product.name_ru}`);
  }
});

// Language Toggle
langToggleBtn?.addEventListener('click', () => {
  currentLang = currentLang === 'uz' ? 'ru' : 'uz';
  if (currentLangText) currentLangText.textContent = currentLang.toUpperCase();
  renderProducts();
});
