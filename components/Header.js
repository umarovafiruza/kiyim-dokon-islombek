import { Icons } from './Icons.js';
import { t } from '../src/i18n.js';

/**
 * Creates Header HTML string
 * @param {Object} props
 * @param {'uz' | 'ru'} props.lang
 * @param {number} props.cartCount
 * @param {string} props.activeRoute
 * @returns {string}
 */
export function createHeader({ lang = 'uz', cartCount = 0, activeRoute = 'home' }) {
  const navLinks = [
    { route: 'home', labelKey: 'navHome' },
    { route: 'catalog', labelKey: 'navCatalog' },
    { route: 'branches', labelKey: 'navBranches' },
    { route: 'about', labelKey: 'navAbout' }
  ];

  return `
    <header class="site-header">
      <div class="container">
        <div class="header-inner">
          
          <!-- Left: Mobile Burger & Brand Logo -->
          <div style="display: flex; align-items: center; gap: 16px;">
            <button class="header-action-btn burger-menu-btn" id="burger-menu-trigger" aria-label="${t('menuTitle', lang)}">
              ${Icons.menu(22)}
            </button>
            <a href="#" class="brand-logo" data-route="home">
              <span>${t('brandName', lang)}</span>
              <span class="brand-logo-badge">${t('brandTag', lang)}</span>
            </a>
          </div>

          <!-- Center: Desktop Nav -->
          <nav>
            <ul class="nav-menu">
              ${navLinks.map(link => `
                <li>
                  <a 
                    href="#${link.route}" 
                    class="nav-link ${activeRoute === link.route ? 'is-active' : ''}" 
                    data-route="${link.route}"
                  >
                    ${t(link.labelKey, lang)}
                  </a>
                </li>
              `).join('')}
            </ul>
          </nav>

          <!-- Right: Actions -->
          <div class="header-actions">
            <!-- Language Switcher -->
            <button class="lang-switch-btn" id="header-lang-btn" title="UZ / RU">
              ${lang.toUpperCase()}
            </button>

            <!-- Search Button -->
            <button class="header-action-btn" id="header-search-btn" title="${t('searchTitle', lang)}">
              ${Icons.search(20)}
            </button>

            <!-- Cart Button -->
            <button class="header-action-btn" id="header-cart-btn" title="${t('cartTitle', lang)}">
              ${Icons.shoppingBag(20)}
              <span class="cart-badge" id="cart-badge-count" style="display: ${cartCount > 0 ? 'flex' : 'none'};">
                ${cartCount}
              </span>
            </button>
          </div>

        </div>
      </div>
    </header>
  `;
}
