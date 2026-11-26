import { Icons } from './Icons.js';
import { t } from '../src/i18n.js';

/**
 * Creates Footer HTML string
 * @param {Object} props
 * @param {'uz' | 'ru'} props.lang
 * @returns {string}
 */
export function createFooter({ lang = 'uz' }) {
  const isUz = lang === 'uz';

  return `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          
          <!-- Col 1: Brand & Bio -->
          <div>
            <div class="brand-logo" style="margin-bottom: 14px;">
              <span>${t('brandName', lang)}</span>
              <span class="brand-logo-badge">${t('brandTag', lang)}</span>
            </div>
            <p style="font-size: 14px; line-height: 1.6; max-width: 320px; margin-bottom: 20px;">
              ${t('brandBio', lang)}
            </p>
            <div style="display: flex; gap: 12px; color: var(--text-primary);">
              <a href="https://t.me" target="_blank" rel="noreferrer" class="header-action-btn" title="Telegram" style="border: 1px solid var(--border-subtle);">
                ${Icons.send(16)}
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" class="header-action-btn" title="Instagram" style="border: 1px solid var(--border-subtle);">
                ${Icons.heart(16)}
              </a>
            </div>
          </div>

          <!-- Col 2: Categories -->
          <div>
            <h4 class="footer-col-title">${isUz ? 'Do‘kon' : 'Каталог'}</h4>
            <ul class="footer-links-list">
              <li><a href="#" class="footer-link" data-category="hoodies">${isUz ? 'Xudilar va Sviterlar' : 'Худи и Свитера'}</a></li>
              <li><a href="#" class="footer-link" data-category="tshirts">${isUz ? 'Futbolkalar va Tops' : 'Футболки и Топы'}</a></li>
              <li><a href="#" class="footer-link" data-category="jackets">${isUz ? 'Kurtkalar va Trench' : 'Куртки и Тренчи'}</a></li>
              <li><a href="#" class="footer-link" data-category="pants">${isUz ? 'Klassik va Kargo Shimlar' : 'Брюки и Карго'}</a></li>
              <li><a href="#" class="footer-link" data-category="accessories">${isUz ? 'Aksessuarlar' : 'Аксессуары'}</a></li>
            </ul>
          </div>

          <!-- Col 3: Company -->
          <div>
            <h4 class="footer-col-title">${isUz ? 'Kompaniya' : 'Компания'}</h4>
            <ul class="footer-links-list">
              <li><a href="#about" class="footer-link" data-route="about">${t('navAbout', lang)}</a></li>
              <li><a href="#branches" class="footer-link" data-route="branches">${t('navBranches', lang)}</a></li>
              <li><a href="#admin" class="footer-link" data-route="admin" style="font-weight: 600; color: var(--text-primary);">${isUz ? 'Admin Panel' : 'Админ Панель'}</a></li>
              <li><a href="#" class="footer-link">${isUz ? 'Karyera va Vakansiyalar' : 'Карьера'}</a></li>
              <li><a href="#" class="footer-link">${isUz ? 'Hamkorlik' : 'Сотрудничество'}</a></li>
            </ul>
          </div>

          <!-- Col 4: Customer Help -->
          <div>
            <h4 class="footer-col-title">${isUz ? 'Yordam' : 'Помощь'}</h4>
            <ul class="footer-links-list">
              <li><a href="#" class="footer-link" id="footer-size-guide-btn">${t('sizeGuide', lang)}</a></li>
              <li><a href="#" class="footer-link">${isUz ? 'Yetkazib berish va to‘lov' : 'Доставка и оплата'}</a></li>
              <li><a href="#" class="footer-link">${isUz ? 'Mahsulotni almashtirish' : 'Обмен и возврат'}</a></li>
              <li><a href="#" class="footer-link">${isUz ? 'Ko‘p beriladigan savollar (FAQ)' : 'Частые вопросы (FAQ)'}</a></li>
            </ul>
          </div>

        </div>

        <!-- Footer Bottom -->
        <div class="footer-bottom">
          <div>
            © 2026 ${t('brandName', lang)} ${t('brandTag', lang)}. ${t('rightsReserved', lang)}
          </div>
          <div class="footer-legal-links">
            <a href="#" class="footer-link">${t('privacyPolicy', lang)}</a>
            <a href="#" class="footer-link">${t('publicOffer', lang)}</a>
          </div>
        </div>
      </div>
    </footer>
  `;
}
