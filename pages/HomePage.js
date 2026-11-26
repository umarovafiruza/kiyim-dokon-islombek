import { Icons } from '../components/Icons.js';
import { createProductCard } from '../components/ProductCard.js';
import { t } from '../src/i18n.js';
import { countActiveFilters } from '../src/filterService.js';
import { wishlistService } from '../src/wishlistService.js';

/**
 * Creates Landing Home Page HTML string (#home)
 * Distinct from the full Catalog view (#catalog): highlights hero editorial banner,
 * featured/new arrivals, category shortcuts, and brand guarantees.
 * @param {Object} props
 * @param {Array} props.products - All active products
 * @param {Array} props.categories - All categories
 * @param {'uz' | 'ru'} props.lang - Active language
 * @returns {string}
 */
export function createLandingPage({
  products = [],
  categories = [],
  lang = 'uz'
}) {
  const isUz = lang === 'uz';

  const featuredProducts = products
    .filter(p => p.is_new || p.is_bestseller)
    .slice(0, 4);
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 4);

  const heroImage = '/hero-bag.png';
  const heroAlt = 'ISLOMBEK ATELIER';

  const showcaseCategories = categories.filter(c => c.id !== 'all' && c.id !== 'new').slice(0, 6);

  const featuredHtml = displayProducts.map(prod => createProductCard({
    product: prod,
    lang,
    isWishlisted: wishlistService.isWishlisted(prod.id)
  })).join('');

  return `
    <div class="home-landing">
      <!-- Editorial Hero -->
      <section class="home-hero">
        <div class="container">
          <div class="home-hero-grid">
            <div class="home-hero-content">
              <span class="badge badge-outline">${t('heroBadge', lang)}</span>
              <h1 class="home-hero-title">${t('heroTitle', lang)}</h1>
              <p class="home-hero-desc">${t('brandBio', lang)}</p>
              <div class="home-hero-actions">
                <button type="button" class="btn btn-primary" data-route="catalog">
                  ${t('heroCtaCatalog', lang)}
                  ${Icons.arrowRight(16)}
                </button>
                <button type="button" class="btn btn-outline" data-route="branches">
                  ${t('heroCtaBranches', lang)}
                </button>
              </div>
            </div>
            ${heroImage ? `
              <div class="home-hero-media">
                <img src="${heroImage}" alt="${heroAlt}" loading="eager" />
              </div>
            ` : ''}
          </div>
        </div>
      </section>

      <!-- Featured / New Arrivals -->
      <section class="home-section">
        <div class="container">
          <div class="home-section-header">
            <h2>${t('featuredTitle', lang)}</h2>
            <button type="button" class="btn btn-outline btn-sm" data-route="catalog">
              ${t('viewAllCatalog', lang)}
              ${Icons.arrowRight(14)}
            </button>
          </div>
          <div class="product-grid" id="home-featured-grid">
            ${featuredHtml}
          </div>
        </div>
      </section>

      <!-- Category Shortcuts -->
      <section class="home-section">
        <div class="container">
          <div class="home-section-header">
            <h2>${t('shopByCategory', lang)}</h2>
          </div>
          <div class="home-category-grid">
            ${showcaseCategories.map(cat => `
              <button type="button" class="home-category-card" data-category="${cat.id}">
                <span class="home-category-name">${isUz ? cat.name_uz : cat.name_ru}</span>
                ${Icons.arrowRight(16)}
              </button>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- Brand Guarantees -->
      <section class="home-section">
        <div class="container">
          <div class="home-guarantees-grid">
            <div class="home-guarantee-card">
              <div class="home-guarantee-icon">${Icons.check(20)}</div>
              <h3>${t('guaranteeDeliveryTitle', lang)}</h3>
              <p>${t('guaranteeDeliveryDesc', lang)}</p>
            </div>
            <div class="home-guarantee-card">
              <div class="home-guarantee-icon">${Icons.check(20)}</div>
              <h3>${t('guaranteeExchangeTitle', lang)}</h3>
              <p>${t('guaranteeExchangeDesc', lang)}</p>
            </div>
            <div class="home-guarantee-card">
              <div class="home-guarantee-icon">${Icons.mapPin(20)}</div>
              <h3>${t('guaranteeStoresTitle', lang)}</h3>
              <p>${t('guaranteeStoresDesc', lang)}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

/**
 * Creates Catalog Page HTML string (#catalog)
 * @param {Object} props
 * @param {Array} props.products - Already filtered and sorted products
 * @param {Array} props.categories - All categories
 * @param {'uz' | 'ru'} props.lang - Active language
 * @param {Object} props.filterCriteria - Current active filter criteria
 * @param {number} props.totalUnfilteredCount - Total catalog count
 * @returns {string}
 */
export function createHomePage({
  products = [],
  categories = [],
  lang = 'uz',
  filterCriteria = {},
  totalUnfilteredCount = 0
}) {
  const isUz = lang === 'uz';
  const activeFiltersCount = countActiveFilters(filterCriteria);

  // Active filter chips (pill tags that user can click to remove)
  const activeChips = [];
  if (filterCriteria.category && filterCriteria.category !== 'all') {
    const catObj = categories.find(c => c.id === filterCriteria.category);
    const catName = catObj ? (isUz ? catObj.name_uz : catObj.name_ru) : filterCriteria.category;
    activeChips.push({ type: 'category', label: `${t('categories', lang)}: ${catName}` });
  }
  if (filterCriteria.gender && filterCriteria.gender !== 'all') {
    const genderLabel = filterCriteria.gender === 'men' 
      ? t('genderMen', lang) 
      : (filterCriteria.gender === 'women' ? t('genderWomen', lang) : t('genderUnisex', lang));
    activeChips.push({ type: 'gender', label: `${t('gender', lang)}: ${genderLabel}` });
  }
  if (filterCriteria.sizes && filterCriteria.sizes.length > 0) {
    activeChips.push({ type: 'sizes', label: `${t('sizes', lang)}: ${filterCriteria.sizes.join(', ')}` });
  }
  if (filterCriteria.priceMin || filterCriteria.priceMax) {
    const minTxt = filterCriteria.priceMin ? `${filterCriteria.priceMin.toLocaleString()} so‘m` : '0';
    const maxTxt = filterCriteria.priceMax ? `${filterCriteria.priceMax.toLocaleString()} so‘m` : '∞';
    activeChips.push({ type: 'price', label: `${minTxt} – ${maxTxt}` });
  }

  const productsHtml = products.length > 0
    ? products.map(prod => createProductCard({
        product: prod,
        lang,
        isWishlisted: wishlistService.isWishlisted(prod.id)
      })).join('')
    : `
      <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; background: rgba(255,255,255,0.4); border-radius: var(--radius-card); border: 1px dashed var(--border-subtle);">
        <h3 style="font-size: 18px; margin-bottom: 8px;">
          ${t('noProductsFound', lang)}
        </h3>
        <p style="font-size: 14px; color: var(--text-secondary); max-width: 400px; margin-inline: auto; margin-bottom: 20px;">
          ${t('noProductsDesc', lang)}
        </p>
        <button type="button" class="btn btn-outline btn-sm" id="reset-filters-btn">
          ${t('clearAllFilters', lang)}
        </button>
      </div>
    `;

  return `
    <div class="home-page">
      <div class="container">
        
        <!-- Category & Filter Bar -->
        <div class="category-filter-bar">
          <!-- Horizontal Category Tabs -->
          <div class="category-tabs-wrapper">
            ${categories.map(cat => `
              <button 
                type="button" 
                class="category-tab-btn ${filterCriteria.category === cat.id ? 'is-active' : ''}" 
                data-category-id="${cat.id}"
              >
                ${isUz ? cat.name_uz : cat.name_ru}
              </button>
            `).join('')}
          </div>

          <!-- Controls: Search, Sort & Filter Drawer Trigger -->
          <div class="catalog-controls-group">
            <!-- Live Search -->
            <div class="live-search-box">
              <span class="live-search-icon">${Icons.search(16)}</span>
              <input 
                type="text" 
                class="live-search-input" 
                placeholder="${t('searchPlaceholder', lang)}" 
                value="${filterCriteria.searchQuery || ''}" 
                id="catalog-search-input"
              />
              ${filterCriteria.searchQuery ? `
                <button type="button" id="clear-search-btn" style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: var(--text-muted); display: flex;">
                  ${Icons.close(14)}
                </button>
              ` : ''}
            </div>

            <!-- Sort By Select -->
            <div class="catalog-sort-box" style="position: relative;">
              <select id="catalog-sort-select" class="catalog-sort-select" style="
                height: 40px;
                padding: 8px 16px;
                border-radius: var(--radius-full);
                border: 1px solid var(--border-subtle);
                background-color: var(--bg-surface);
                font-size: var(--font-size-sm);
                font-weight: 500;
                cursor: pointer;
              ">
                <option value="default" ${filterCriteria.sortBy === 'default' ? 'selected' : ''}>${t('sortDefault', lang)}</option>
                <option value="price-asc" ${filterCriteria.sortBy === 'price-asc' ? 'selected' : ''}>${t('sortPriceAsc', lang)}</option>
                <option value="price-desc" ${filterCriteria.sortBy === 'price-desc' ? 'selected' : ''}>${t('sortPriceDesc', lang)}</option>
                <option value="rating" ${filterCriteria.sortBy === 'rating' ? 'selected' : ''}>${t('sortRating', lang)}</option>
                <option value="newest" ${filterCriteria.sortBy === 'newest' ? 'selected' : ''}>${t('sortNewest', lang)}</option>
              </select>
            </div>

            <!-- Filter Trigger Button -->
            <button type="button" class="filter-trigger-btn" id="home-filter-btn" style="${activeFiltersCount > 0 ? 'border-color: var(--text-primary); font-weight: 700;' : ''}">
              ${Icons.filter(16)}
              <span>${t('filters', lang)}</span>
              ${activeFiltersCount > 0 ? `
                <span style="background-color: var(--text-primary); color: var(--text-inverse); border-radius: var(--radius-full); padding: 1px 7px; font-size: 11px;">
                  ${activeFiltersCount}
                </span>
              ` : ''}
            </button>
          </div>
        </div>

        <!-- Meta Results & Active Filter Chips Bar -->
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 20px;">
          <div style="font-size: var(--font-size-sm); color: var(--text-secondary);">
            <strong style="color: var(--text-primary);">${products.length}</strong> ${t('productsFound', lang)}
          </div>

          ${activeChips.length > 0 ? `
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <span style="font-size: 12px; color: var(--text-muted);">${t('activeFilters', lang)}:</span>
              ${activeChips.map(chip => `
                <span style="
                  display: inline-flex;
                  align-items: center;
                  gap: 6px;
                  background-color: var(--bg-surface);
                  border: 1px solid var(--border-subtle);
                  border-radius: var(--radius-full);
                  padding: 3px 10px;
                  font-size: 12px;
                  font-weight: 500;
                ">
                  ${chip.label}
                  <button type="button" class="remove-chip-btn" data-chip-type="${chip.type}" style="border: none; background: none; cursor: pointer; color: var(--text-muted); display: flex; padding: 0;">
                    ${Icons.close(12)}
                  </button>
                </span>
              `).join('')}
              <button type="button" id="clear-all-chips-btn" style="background: none; border: none; font-size: 12px; text-decoration: underline; color: var(--text-secondary); cursor: pointer; margin-left: 4px;">
                ${t('clearAllFilters', lang)}
              </button>
            </div>
          ` : ''}
        </div>

        <!-- Product Grid -->
        <div class="product-grid" id="home-product-grid">
          ${productsHtml}
        </div>

      </div>

      <!-- Editorial Full-Width Banner -->
      <section class="editorial-banner">
        <div class="editorial-banner-content">
          <span class="editorial-banner-badge">${isUz ? 'Yangi Mavsum 2026' : 'Новый Сезон 2026'}</span>
          <h2 class="editorial-banner-title">
            ${isUz ? 'MINIMALIST CASUAL & STREETWEAR' : 'МИНИМАЛИЗМ И СВОБОДНЫЙ СИЛУЭТ'}
          </h2>
          <p class="editorial-banner-text">
            ${isUz 
              ? 'Yuqori zichlikdagi 100% paxta va erkin kiyim bichimi har kuni qulaylik va bejirim ko‘rinish beradi.' 
              : 'Плотный органический хлопок и безупречный свободный крой для тех, кто ценит форму и комфорт.'}
          </p>
          <button class="btn btn-ghost btn-lg" id="banner-explore-btn">
            ${isUz ? 'Kolleksiyani ko‘rish' : 'Смотреть коллекцию'}
          </button>
        </div>
      </section>

      <!-- Trust & Service Highlights -->
      <div class="container">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 32px; padding-block: 48px; border-top: 1px solid var(--border-subtle);">
          <div style="display: flex; gap: 16px; align-items: flex-start;">
            <div style="font-size: 1.25rem; font-weight: 800; color: var(--text-muted); font-family: var(--font-family-display); letter-spacing: -0.02em; padding-top: 2px;">
              01
            </div>
            <div>
              <h4 style="font-size: 15px; font-weight: 700; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.02em;">${isUz ? 'Premium Sifat' : 'Премиальное качество'}</h4>
              <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.6;">${isUz ? '420 g/m² zichlikdagi tabiiy matolar va mustahkam tikuv.' : 'Плотные натуральные ткани и надежная фурнитура.'}</p>
            </div>
          </div>

          <div style="display: flex; gap: 16px; align-items: flex-start;">
            <div style="font-size: 1.25rem; font-weight: 800; color: var(--text-muted); font-family: var(--font-family-display); letter-spacing: -0.02em; padding-top: 2px;">
              02
            </div>
            <div>
              <h4 style="font-size: 15px; font-weight: 700; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.02em;">${isUz ? 'Tezkor Yetkazib Berish' : 'Быстрая доставка'}</h4>
              <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.6;">${isUz ? 'Toshkent bo‘ylab 24 soat ichida, viloyatlarga 2–3 kunda.' : 'По Ташкенту в течение 24 часов, в регионы 2–3 дня.'}</p>
            </div>
          </div>

          <div style="display: flex; gap: 16px; align-items: flex-start;">
            <div style="font-size: 1.25rem; font-weight: 800; color: var(--text-muted); font-family: var(--font-family-display); letter-spacing: -0.02em; padding-top: 2px;">
              03
            </div>
            <div>
              <h4 style="font-size: 15px; font-weight: 700; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.02em;">${isUz ? '3 ta Oflayn Filial' : '3 Офлайн Филиала'}</h4>
              <p style="font-size: 13px; color: var(--text-secondary); line-height: 1.6;">${isUz ? 'Kiyib ko‘rish va o‘zingiz olib ketish imkoniyati.' : 'Примерка и самовывоз в удобном для вас районе.'}</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  `;
}
