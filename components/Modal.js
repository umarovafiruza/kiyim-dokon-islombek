import { Icons } from './Icons.js';

export class Modal {
  /**
   * @param {Object} options
   * @param {string} [options.id='app-modal']
   * @param {string} [options.title='']
   * @param {string} [options.bodyHtml='']
   * @param {string} [options.footerHtml='']
   * @param {Function} [options.onClose]
   */
  constructor({ id = 'app-modal', title = '', bodyHtml = '', footerHtml = '', onClose = null } = {}) {
    this.id = id;
    this.title = title;
    this.bodyHtml = bodyHtml;
    this.footerHtml = footerHtml;
    this.onClose = onClose;
    this.isOpen = false;
    this.element = null;

    this.init();
  }

  init() {
    let existing = document.getElementById(this.id);
    if (!existing) {
      existing = document.createElement('div');
      existing.id = this.id;
      existing.className = 'modal-overlay';
      existing.innerHTML = `
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="${this.id}-title">
          <div class="modal-header">
            <h3 class="modal-title" id="${this.id}-title">${this.title}</h3>
            <button class="modal-close-btn" aria-label="Yopish" data-action="close">
              ${Icons.close(18)}
            </button>
          </div>
          <div class="modal-body" id="${this.id}-body">
            ${this.bodyHtml}
          </div>
          ${this.footerHtml ? `<div class="modal-footer" id="${this.id}-footer">${this.footerHtml}</div>` : ''}
        </div>
      `;
      document.body.appendChild(existing);
    }

    this.element = existing;
    this.bindEvents();
  }

  bindEvents() {
    this.element.addEventListener('click', (e) => {
      if (e.target === this.element || e.target.closest('[data-action="close"]')) {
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
      const titleEl = this.element.querySelector('.modal-title');
      if (titleEl) titleEl.textContent = title;
    }
    if (bodyHtml !== undefined) {
      const bodyEl = this.element.querySelector('.modal-body');
      if (bodyEl) bodyEl.innerHTML = bodyHtml;
    }
    if (footerHtml !== undefined) {
      let footerEl = this.element.querySelector('.modal-footer');
      if (!footerEl && footerHtml) {
        footerEl = document.createElement('div');
        footerEl.className = 'modal-footer';
        this.element.querySelector('.modal-dialog').appendChild(footerEl);
      }
      if (footerEl) {
        if (footerHtml) {
          footerEl.innerHTML = footerHtml;
          footerEl.style.display = 'flex';
        } else {
          footerEl.style.display = 'none';
        }
      }
    }
  }

  open() {
    this.isOpen = true;
    this.element.classList.add('is-open');
    document.body.classList.add('scroll-locked');
  }

  close() {
    this.isOpen = false;
    this.element.classList.remove('is-open');
    document.body.classList.remove('scroll-locked');
    if (typeof this.onClose === 'function') {
      this.onClose();
    }
  }
}
