import { Icons } from './Icons.js';

export class Drawer {
  /**
   * @param {Object} options
   * @param {string} [options.id='app-drawer']
   * @param {'right' | 'left'} [options.direction='right']
   * @param {string} [options.title='']
   * @param {string} [options.bodyHtml='']
   * @param {string} [options.footerHtml='']
   * @param {Function} [options.onClose]
   */
  constructor({
    id = 'app-drawer',
    direction = 'right',
    title = '',
    bodyHtml = '',
    footerHtml = '',
    onClose = null
  } = {}) {
    this.id = id;
    this.direction = direction;
    this.title = title;
    this.bodyHtml = bodyHtml;
    this.footerHtml = footerHtml;
    this.onClose = onClose;
    this.isOpen = false;
    this.overlayEl = null;
    this.panelEl = null;

    this.init();
  }

  init() {
    let overlay = document.getElementById(`${this.id}-overlay`);
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = `${this.id}-overlay`;
      overlay.className = 'drawer-overlay';
      document.body.appendChild(overlay);
    }

    let panel = document.getElementById(`${this.id}-panel`);
    if (!panel) {
      panel = document.createElement('div');
      panel.id = `${this.id}-panel`;
      panel.className = `drawer-panel drawer-${this.direction}`;
      panel.innerHTML = `
        <div class="drawer-header">
          <h3 class="drawer-title" id="${this.id}-title">${this.title}</h3>
          <button class="modal-close-btn" aria-label="Yopish" data-action="close">
            ${Icons.close(18)}
          </button>
        </div>
        <div class="drawer-body" id="${this.id}-body">
          ${this.bodyHtml}
        </div>
        ${this.footerHtml ? `<div class="drawer-footer" id="${this.id}-footer">${this.footerHtml}</div>` : ''}
      `;
      document.body.appendChild(panel);
    }

    this.overlayEl = overlay;
    this.panelEl = panel;
    this.bindEvents();
  }

  bindEvents() {
    this.overlayEl.addEventListener('click', () => this.close());

    this.panelEl.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="close"]')) {
        this.close();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });
  }

  setContent({ title, bodyHtml, footerHtml }) {
    if (title !== undefined) {
      const titleEl = this.panelEl.querySelector('.drawer-title');
      if (titleEl) titleEl.textContent = title;
    }
    if (bodyHtml !== undefined) {
      const bodyEl = this.panelEl.querySelector('.drawer-body');
      if (bodyEl) bodyEl.innerHTML = bodyHtml;
    }
    if (footerHtml !== undefined) {
      let footerEl = this.panelEl.querySelector('.drawer-footer');
      if (!footerEl && footerHtml) {
        footerEl = document.createElement('div');
        footerEl.className = 'drawer-footer';
        this.panelEl.appendChild(footerEl);
      }
      if (footerEl) {
        if (footerHtml) {
          footerEl.innerHTML = footerHtml;
          footerEl.style.display = 'block';
        } else {
          footerEl.style.display = 'none';
        }
      }
    }
  }

  open() {
    this.isOpen = true;
    this.overlayEl.classList.add('is-open');
    this.panelEl.classList.add('is-open');
    document.body.classList.add('scroll-locked');
  }

  close() {
    this.isOpen = false;
    this.overlayEl.classList.remove('is-open');
    this.panelEl.classList.remove('is-open');
    document.body.classList.remove('scroll-locked');
    if (typeof this.onClose === 'function') {
      this.onClose();
    }
  }
}
