import { Icons } from '../components/Icons.js';
import { formatPrice, createProductCard } from '../components/ProductCard.js';
import { t } from '../src/i18n.js';
import { wishlistService } from '../src/wishlistService.js';

/**
 * Creates PDP HTML string
 * @param {Object} props
 * @param {Object} props.product
 * @param {Array} props.allProducts
 * @param {'uz' | 'ru'} props.lang
 * @param {number} [props.activeVariantIndex=0]
 * @param {number} [props.activeImageIndex=0]
 * @param {string|null} [props.selectedSize=null]
 * @param {number} [props.quantity=1]
 * @returns {string}
 */
export function createPDPPage({
  product,
  allProducts = [],
  lang = 'uz',
  activeVariantIndex = 0,
  activeImageIndex = 0,
  selectedSize = null,
  quantity = 1
}) {
  const isUz = lang === 'uz';
  const name = isUz ? product.name_uz : product.name_ru;
  const description = isUz ? product.description_uz : product.description_ru;
  const variant = product.variants[activeVariantIndex] || product.variants[0];
  const images = variant.images || [];
  const currentImage = images[activeImageIndex] || images[0];

  const price = product.discount_price || product.base_price;
  const oldPrice = product.discount_price ? product.base_price : null;

  // Selected size fallback
  const availableSizes = variant.sizes || [];
  const activeSize = selectedSize || (availableSizes.find(s => s.stock_qty > 0)?.size || null);

  const isWishlisted = wishlistService.isWishlisted(product.id);

  // Related products
  const related = allProducts
    .filter(p => p.id !== product.id && (p.category_id === product.category_id || p.gender === product.gender))
    .slice(0, 4);

  return `
    <div class="pdp-page">
      <div class="container">
        
        <!-- Breadcrumb -->
        <nav class="pdp-breadcrumb" aria-label="Breadcrumb">
          <a href="#home" data-route="home">${t('navHome', lang)}</a>
          <span>/</span>
          <a href="#catalog" data-route="catalog" data-category="${product.category_id}">
            ${product.category_id}
          </a>
          <span>/</span>
          <span style="color: var(--text-primary); font-weight: 500;">${name}</span>
        </nav>

        <!-- PDP Layout -->
        <div class="pdp-layout">
          
          <!-- Left: Gallery -->
          <div class="pdp-gallery">
            <div class="pdp-thumbnails">
              ${images.map((img, idx) => `
                <div 
                  class="pdp-thumb-item ${idx === activeImageIndex ? 'is-active' : ''}" 
                  data-thumb-idx="${idx}"
                >
                  <img src="${img}" alt="${name} view ${idx + 1}" class="pdp-thumb-img" loading="lazy" decoding="async" />
                </div>
              `).join('')}
            </div>

            <div class="pdp-main-image-box">
              <img 
                src="${currentImage}" 
                alt="${name}" 
                class="pdp-main-image" 
                id="pdp-main-img" 
                fetchpriority="high"
                decoding="async"
              />
            </div>
          </div>

          <!-- Right: Info & Buy Box -->
          <div class="pdp-info">
            <div>
              <div class="pdp-meta-header">
                <span class="pdp-sku">${t('sku', lang)}: ${product.sku}</span>
                <button 
                  type="button" 
                  class="product-card__action-btn ${isWishlisted ? 'is-active' : ''}" 
                  style="${isWishlisted ? 'color: var(--status-sale);' : ''}"
                  data-action="wishlist" 
                  data-product-id="${product.id}"
                  title="${isWishlisted ? t('removeFromWishlist', lang) : t('addToWishlist', lang)}"
                >
                  ${Icons.heart(18, '', isWishlisted)}
                </button>
              </div>

              <h1 class="pdp-title" style="margin-top: 8px;">${name}</h1>

              <div style="display: flex; align-items: center; gap: 8px; margin-top: 10px;">
                <div class="product-card__rating">
                  ${Icons.star(14)}
                  <span style="font-size: 14px;">${product.rating || '4.9'}</span>
                </div>
                <span style="font-size: 13px; color: var(--text-secondary);">
                  (${product.review_count || 24} ${t('reviewsCount', lang)})
                </span>
              </div>
            </div>

            <!-- Price -->
            <div class="pdp-pricing-row">
              <span class="pdp-price" style="${product.discount_price ? 'color: var(--status-sale);' : ''}">
                ${formatPrice(price, lang)}
              </span>
              ${oldPrice ? `
                <span class="pdp-old-price">${formatPrice(oldPrice, lang)}</span>
                <span class="badge badge-sale">
                  -${Math.round(((oldPrice - price) / oldPrice) * 100)}%
                </span>
              ` : ''}
            </div>

            <!-- Color Selection -->
            <div class="pdp-color-picker">
              <div class="pdp-label-row">
                <span class="pdp-label-name">${t('color', lang)}:</span>
                <span style="color: var(--text-secondary); font-size: 13px;">
                  ${isUz ? variant.color_name_uz : variant.color_name_ru}
                </span>
              </div>
              <div class="pdp-swatches">
                ${product.variants.map((v, idx) => `
                  <button 
                    type="button" 
                    class="pdp-swatch-item ${idx === activeVariantIndex ? 'is-active' : ''}" 
                    style="background-color: ${v.color_hex};"
                    title="${isUz ? v.color_name_uz : v.color_name_ru}"
                    data-variant-idx="${idx}"
                  ></button>
                `).join('')}
              </div>
            </div>

            <!-- Size Selection -->
            <div class="pdp-size-picker">
              <div class="pdp-label-row">
                <span class="pdp-label-name">${t('size', lang)}:</span>
                <button type="button" class="pdp-size-guide-btn" id="pdp-size-guide-trigger">
                  ${t('sizeGuide', lang)}
                </button>
              </div>
              <div class="size-chips" id="pdp-sizes-container">
                ${availableSizes.map(s => `
                  <button 
                    type="button" 
                    class="size-chip ${s.size === activeSize ? 'is-active' : ''} ${s.stock_qty <= 0 ? 'is-out-of-stock' : ''}" 
                    ${s.stock_qty <= 0 ? 'disabled' : ''}
                    data-size="${s.size}"
                  >
                    ${s.size}
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Quantity & Actions -->
            <div style="display: flex; gap: 12px; align-items: center; margin-top: 8px;">
              <div style="display: flex; align-items: center; border: 1px solid var(--border-subtle); border-radius: var(--radius-btn); height: 48px; background: var(--bg-surface);">
                <button type="button" id="pdp-qty-minus" style="padding: 0 14px; height: 100%; cursor: pointer;">
                  ${Icons.minus(14)}
                </button>
                <span id="pdp-qty-display" style="padding: 0 8px; font-weight: 600; font-size: 15px; min-width: 24px; text-align: center;">
                  ${quantity}
                </span>
                <button type="button" id="pdp-qty-plus" style="padding: 0 14px; height: 100%; cursor: pointer;">
                  ${Icons.plus(14)}
                </button>
              </div>

              <button 
                type="button" 
                class="btn btn-primary btn-lg" 
                style="flex: 1;" 
                id="pdp-add-to-cart-btn"
                data-product-id="${product.id}"
                data-variant-idx="${activeVariantIndex}"
                data-size="${activeSize}"
              >
                ${Icons.shoppingBag(18)}
                <span>${t('addToCart', lang)}</span>
              </button>
            </div>

            <!-- Telegram Instant Order CTA -->
            <button 
              type="button" 
              class="btn btn-outline btn-full" 
              id="pdp-telegram-order-btn" 
              style="color: #0088cc; border-color: #0088cc;"
            >
              ${Icons.send(18)}
              <span>${t('telegramQuickOrder', lang)}</span>
            </button>

            <!-- Store Stock & Delivery Info -->
            <div class="pdp-benefits-list">
              <div class="pdp-benefit-item">
                <span style="font-weight: 700; color: var(--text-primary);">—</span>
                <span>${t('inStoresAvailable', lang)}</span>
              </div>
              <div class="pdp-benefit-item">
                <span style="font-weight: 700; color: var(--text-primary);">—</span>
                <span>${t('fastDeliveryUz', lang)}</span>
              </div>
              <div class="pdp-benefit-item">
                <span style="font-weight: 700; color: var(--text-primary);">—</span>
                <span>${t('exchangeGuarantee', lang)}</span>
              </div>
            </div>

            <!-- Description -->
            <div>
              <h4 style="font-size: 15px; font-weight: 600; margin-bottom: 8px;">
                ${t('productDescription', lang)}
              </h4>
              <p style="font-size: 14px; line-height: 1.6; color: var(--text-secondary);">
                ${description}
              </p>
            </div>

          </div>
        </div>

        <!-- Related Products Section -->
        ${related.length > 0 ? `
          <div style="margin-top: 80px; padding-top: 40px; border-top: 1px solid var(--border-subtle);">
            <h2 style="font-size: 1.5rem; text-transform: uppercase; margin-bottom: 24px;">
              ${t('relatedProducts', lang)}
            </h2>
            <div class="product-grid" id="related-product-grid">
              ${related.map(p => createProductCard({
                product: p,
                lang,
                isWishlisted: wishlistService.isWishlisted(p.id)
              })).join('')}
            </div>
          </div>
        ` : ''}

      </div>
    </div>
  `;
}
