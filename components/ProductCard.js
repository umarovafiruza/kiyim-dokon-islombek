import { Icons } from './Icons.js';
import { createBadge } from './Badge.js';

/**
 * Format price in Uzbek Som
 * @param {number} amount
 * @param {'uz' | 'ru'} [lang='uz']
 * @returns {string}
 */
export function formatPrice(amount, lang = 'uz') {
  if (typeof amount !== 'number') return '';
  const formatted = amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return lang === 'ru' ? `${formatted} сум` : `${formatted} so‘m`;
}

/**
 * Creates HTML string for a Product Card
 * @param {Object} props
 * @param {Object} props.product - Mahsulot ma'lumoti
 * @param {'uz' | 'ru'} [props.lang='uz'] - Til
 * @param {number} [props.activeVariantIndex=0] - Tanlangan rang varianti
 * @param {boolean} [props.isWishlisted=false] - Sevimlilarga qo'shilganligi
 * @returns {string} HTML string
 */
export function createProductCard({ product, lang = 'uz', activeVariantIndex = 0, isWishlisted = false }) {
  const isUz = lang === 'uz';
  const name = isUz ? product.name_uz : product.name_ru;
  const currentVariant = product.variants[activeVariantIndex] || product.variants[0];

  const primaryImg = currentVariant.images[0] || 'https://via.placeholder.com/600x800';
  const hoverImg = currentVariant.images[1] || primaryImg;

  // Badges
  let badgesHtml = '';
  if (product.badge === 'sale' && product.discount_price) {
    const discountPercent = Math.round(((product.base_price - product.discount_price) / product.base_price) * 100);
    badgesHtml += createBadge({ text: `-${discountPercent}%`, type: 'sale' });
  } else if (product.badge === 'new' || product.is_new) {
    badgesHtml += createBadge({ text: isUz ? 'Yangi' : 'New', type: 'new' });
  }

  // Price
  let priceHtml = '';
  if (product.discount_price) {
    priceHtml = `
      <span class="product-card__price" style="color: var(--status-sale);">
        ${formatPrice(product.discount_price, lang)}
      </span>
      <span class="product-card__old-price">
        ${formatPrice(product.base_price, lang)}
      </span>
    `;
  } else {
    priceHtml = `
      <span class="product-card__price">
        ${formatPrice(product.base_price, lang)}
      </span>
    `;
  }

  // Color Swatches
  let swatchesHtml = '';
  if (product.variants && product.variants.length > 1) {
    swatchesHtml = `
      <div class="product-card__swatches" data-product-id="${product.id}">
        ${product.variants.map((v, idx) => `
          <button 
            type="button"
            class="swatch-item ${idx === activeVariantIndex ? 'is-active' : ''}" 
            style="background-color: ${v.color_hex};"
            title="${isUz ? v.color_name_uz : v.color_name_ru}"
            aria-label="${isUz ? v.color_name_uz : v.color_name_ru}"
            data-variant-idx="${idx}"
            data-product-id="${product.id}"
          ></button>
        `).join('')}
      </div>
    `;
  }

  return `
    <article class="product-card" data-product-id="${product.id}" data-active-variant="${activeVariantIndex}">
      <div class="product-card__image-box">
        <img 
          class="product-card__img product-card__img--primary" 
          src="${primaryImg}" 
          alt="${name}" 
          loading="lazy" 
          decoding="async"
        />
        <img 
          class="product-card__img product-card__img--hover" 
          src="${hoverImg}" 
          alt="${name} hover view" 
          loading="lazy" 
          decoding="async"
        />
        
        <div class="product-card__badges">
          ${badgesHtml}
        </div>

        <div class="product-card__actions">
          <button 
            type="button" 
            class="product-card__action-btn ${isWishlisted ? 'is-active' : ''}" 
            style="${isWishlisted ? 'color: var(--status-sale);' : ''}"
            title="${isUz ? 'Sevimlilar' : 'В избранное'}"
            aria-label="${isUz ? 'Sevimlilar' : 'В избранное'}"
            data-action="wishlist"
            data-product-id="${product.id}"
          >
            ${Icons.heart(16, '', isWishlisted)}
          </button>
        </div>
      </div>

      <div class="product-card__details">
        <div class="product-card__meta-row">
          <span class="product-card__category">${product.category_id}</span>
          ${product.rating ? `
            <div class="product-card__rating">
              ${Icons.star(12)}
              <span>${product.rating}</span>
            </div>
          ` : ''}
        </div>

        <h3 class="product-card__title" title="${name}">
          <a href="#" data-action="view-pdp" data-product-id="${product.id}">${name}</a>
        </h3>

        ${swatchesHtml}

        <div class="product-card__bottom-row">
          <div class="product-card__pricing">
            ${priceHtml}
          </div>

          <button 
            type="button" 
            class="btn-quick-add" 
            title="${isUz ? 'Savatchaga tezkor qo‘shish' : 'Быстро добавить'}"
            aria-label="${isUz ? 'Savatchaga tezkor qo‘shish' : 'Быстро добавить'}"
            data-action="quick-add" 
            data-product-id="${product.id}"
          >
            ${Icons.shoppingBag(18)}
          </button>
        </div>
      </div>
    </article>
  `;
}

/**
 * Attach global event delegation for product card actions (swatches, quick add, wishlist)
 * @param {HTMLElement} containerEl
 * @param {Object} options
 * @param {Array} options.products
 * @param {'uz' | 'ru'} options.lang
 * @param {Function} options.onQuickAdd
 * @param {Function} options.onSelectProduct
 * @param {Function} options.onToggleWishlist
 */
export function initProductCardInteractions(containerEl, {
  products,
  lang = 'uz',
  onQuickAdd,
  onSelectProduct,
  onToggleWishlist
}) {
  containerEl.addEventListener('click', (e) => {
    // 1. Swatch click: update variant and image
    const swatch = e.target.closest('.swatch-item');
    if (swatch) {
      e.preventDefault();
      const prodId = swatch.dataset.productId;
      const variantIdx = parseInt(swatch.dataset.variantIdx, 10);
      const card = swatch.closest('.product-card');
      const product = products.find(p => p.id === prodId);

      if (card && product && product.variants[variantIdx]) {
        const variant = product.variants[variantIdx];
        const primaryImg = card.querySelector('.product-card__img--primary');
        const hoverImg = card.querySelector('.product-card__img--hover');

        if (primaryImg && variant.images[0]) primaryImg.src = variant.images[0];
        if (hoverImg && variant.images[1]) hoverImg.src = variant.images[1];

        card.querySelectorAll('.swatch-item').forEach((s, idx) => {
          s.classList.toggle('is-active', idx === variantIdx);
        });

        card.dataset.activeVariant = variantIdx;
      }
      return;
    }

    // 2. Quick add button click
    const quickAddBtn = e.target.closest('[data-action="quick-add"]');
    if (quickAddBtn) {
      e.preventDefault();
      const prodId = quickAddBtn.dataset.productId;
      const card = quickAddBtn.closest('.product-card');
      const variantIdx = card ? parseInt(card.dataset.activeVariant || '0', 10) : 0;
      const product = products.find(p => p.id === prodId);

      if (typeof onQuickAdd === 'function' && product) {
        onQuickAdd({ product, variantIndex: variantIdx });
      }
      return;
    }

    // 3. Wishlist toggle
    const wishlistBtn = e.target.closest('[data-action="wishlist"]');
    if (wishlistBtn) {
      e.preventDefault();
      const prodId = wishlistBtn.dataset.productId;
      if (typeof onToggleWishlist === 'function' && prodId) {
        const isAdded = onToggleWishlist(prodId);
        wishlistBtn.classList.toggle('is-active', isAdded);
        wishlistBtn.innerHTML = Icons.heart(16, '', isAdded);
        wishlistBtn.style.color = isAdded ? 'var(--status-sale)' : 'var(--text-primary)';
      }
      return;
    }

    // 4. View PDP click
    const pdpLink = e.target.closest('[data-action="view-pdp"]');
    if (pdpLink) {
      e.preventDefault();
      const prodId = pdpLink.dataset.productId;
      const product = products.find(p => p.id === prodId);
      if (typeof onSelectProduct === 'function' && product) {
        onSelectProduct(product);
      }
    }
  });
}
