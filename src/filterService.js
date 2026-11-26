/**
 * Filter and sorting engine for products catalog
 */

export const DEFAULT_FILTER_CRITERIA = {
  category: 'all',
  gender: 'all',
  sizes: [], // e.g. ['S', 'M']
  priceMin: null,
  priceMax: null,
  searchQuery: '',
  sortBy: 'default' // 'default' | 'price-asc' | 'price-desc' | 'rating' | 'newest'
};

/**
 * Filter and sort a list of products based on criteria
 * @param {Array} products
 * @param {Object} criteria
 * @param {'uz' | 'ru'} lang
 * @returns {Array}
 */
export function filterAndSortProducts(products, criteria, lang = 'uz') {
  let result = [...products];

  // 1. Category Filter
  if (criteria.category && criteria.category !== 'all') {
    if (criteria.category === 'new') {
      result = result.filter(p => p.is_new || p.badge === 'new');
    } else {
      result = result.filter(p => p.category_id === criteria.category);
    }
  }

  // 2. Gender Filter
  if (criteria.gender && criteria.gender !== 'all') {
    result = result.filter(p => {
      if (p.gender === 'unisex') return true;
      return p.gender === criteria.gender;
    });
  }

  // 3. Size Filter
  if (criteria.sizes && criteria.sizes.length > 0) {
    result = result.filter(p => {
      // Check if any variant has any of the selected sizes with stock > 0
      return p.variants.some(variant => {
        return variant.sizes.some(sizeObj => {
          return criteria.sizes.includes(sizeObj.size) && sizeObj.stock_qty > 0;
        });
      });
    });
  }

  // 4. Price Min / Max Filter
  if (criteria.priceMin !== null && criteria.priceMin !== undefined && !isNaN(criteria.priceMin) && criteria.priceMin > 0) {
    result = result.filter(p => {
      const price = p.discount_price || p.base_price;
      return price >= criteria.priceMin;
    });
  }

  if (criteria.priceMax !== null && criteria.priceMax !== undefined && !isNaN(criteria.priceMax) && criteria.priceMax > 0) {
    result = result.filter(p => {
      const price = p.discount_price || p.base_price;
      return price <= criteria.priceMax;
    });
  }

  // 5. Search Query
  if (criteria.searchQuery && criteria.searchQuery.trim()) {
    const q = criteria.searchQuery.toLowerCase().trim();
    result = result.filter(p => {
      const nameUz = (p.name_uz || '').toLowerCase();
      const nameRu = (p.name_ru || '').toLowerCase();
      const sku = (p.sku || '').toLowerCase();
      return nameUz.includes(q) || nameRu.includes(q) || sku.includes(q);
    });
  }

  // 6. Sorting
  switch (criteria.sortBy) {
    case 'price-asc':
      result.sort((a, b) => {
        const priceA = a.discount_price || a.base_price;
        const priceB = b.discount_price || b.base_price;
        return priceA - priceB;
      });
      break;

    case 'price-desc':
      result.sort((a, b) => {
        const priceA = a.discount_price || a.base_price;
        const priceB = b.discount_price || b.base_price;
        return priceB - priceA;
      });
      break;

    case 'rating':
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      break;

    case 'newest':
      result.sort((a, b) => (b.is_new ? 1 : 0) - (a.is_new ? 1 : 0));
      break;

    case 'default':
    default:
      // Keep natural order (bestsellers / featured first)
      result.sort((a, b) => (b.is_bestseller ? 1 : 0) - (a.is_bestseller ? 1 : 0));
      break;
  }

  return result;
}

/**
 * Calculate how many active filters are currently applied (excluding default 'all')
 * @param {Object} criteria
 * @returns {number}
 */
export function countActiveFilters(criteria) {
  let count = 0;
  if (criteria.category && criteria.category !== 'all') count++;
  if (criteria.gender && criteria.gender !== 'all') count++;
  if (criteria.sizes && criteria.sizes.length > 0) count += criteria.sizes.length;
  if (criteria.priceMin && criteria.priceMin > 0) count++;
  if (criteria.priceMax && criteria.priceMax > 0) count++;
  if (criteria.sortBy && criteria.sortBy !== 'default') count++;
  return count;
}
