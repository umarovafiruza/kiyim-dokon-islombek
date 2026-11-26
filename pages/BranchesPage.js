import { Icons } from '../components/Icons.js';
import { t } from '../src/i18n.js';

/**
 * Creates Branches Page HTML string
 * @param {Object} props
 * @param {Array} props.branches
 * @param {'uz' | 'ru'} props.lang
 * @param {string} [props.activeBranchId='branch-1']
 * @returns {string}
 */
export function createBranchesPage({ branches = [], lang = 'uz', activeBranchId = 'branch-1' }) {
  const isUz = lang === 'uz';
  const activeBranch = branches.find(b => b.id === activeBranchId) || branches[0];

  return `
    <div class="branches-page">
      <div class="container">
        
        <!-- Header -->
        <div class="branches-header">
          <span class="badge badge-outline" style="margin-bottom: 8px;">
            ${t('branchesHeaderBadge', lang)}
          </span>
          <h1 style="font-size: clamp(2rem, 4vw, 2.75rem); text-transform: uppercase;">
            ${t('branchesTitle', lang)}
          </h1>
          <p style="margin-top: 8px; font-size: 15px; color: var(--text-secondary);">
            ${t('branchesSubtitle', lang)}
          </p>
        </div>

        <!-- Branches Layout -->
        <div class="branches-layout">
          
          <!-- Branch Cards List -->
          <div class="branch-cards-list">
            ${branches.map(branch => {
              const isActive = branch.id === activeBranch.id;
              const name = isUz ? branch.name_uz : branch.name_ru;
              const address = isUz ? branch.address_uz : branch.address_ru;
              const landmark = isUz ? branch.landmark_uz : branch.landmark_ru;
              const hours = isUz ? branch.working_hours : branch.working_hours_ru;

              return `
                <div 
                  class="branch-card ${isActive ? 'is-active' : ''}" 
                  data-branch-id="${branch.id}"
                >
                  <div class="branch-card-header">
                    <h3 class="branch-card-title">${name}</h3>
                    ${isActive ? `<span class="badge badge-new">${t('onMap', lang)}</span>` : ''}
                  </div>

                  <div class="branch-card-details">
                    <div>
                      <span style="font-weight: 600; color: var(--text-primary);">${isUz ? 'Manzil:' : 'Адрес:'}</span>
                      <span>${address}</span>
                    </div>

                    <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
                      ${landmark}
                    </div>

                    <div style="margin-top: 6px;">
                      <span style="font-weight: 600; color: var(--text-primary);">${isUz ? 'Ish vaqti:' : 'График:'}</span>
                      <span>${hours}</span>
                    </div>

                    <div style="margin-top: 4px;">
                      <span style="font-weight: 600; color: var(--text-primary);">${isUz ? 'Telefon:' : 'Телефон:'}</span>
                      <a href="tel:${branch.phone.replace(/\s+/g, '')}" style="color: var(--text-primary); font-weight: 600; text-decoration: underline;">
                        ${branch.phone}
                      </a>
                    </div>
                  </div>

                  <div style="margin-top: 16px; display: flex; gap: 8px;">
                    <button type="button" class="btn btn-outline btn-sm select-branch-map-btn" data-branch-id="${branch.id}">
                      ${t('openOnMap', lang)}
                    </button>
                    <a href="tel:${branch.phone.replace(/\s+/g, '')}" class="btn btn-secondary btn-sm">
                      ${t('callBranch', lang)}
                    </a>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <!-- Interactive Map Box -->
          <div class="branch-map-container" id="branch-map-wrapper">
            <iframe 
              class="branch-map-iframe" 
              src="${activeBranch ? activeBranch.map_url : ''}" 
              loading="lazy" 
              title="Google Map Branch Location"
            ></iframe>
          </div>

        </div>

      </div>
    </div>
  `;
}
