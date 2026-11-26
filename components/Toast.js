import { Icons } from './Icons.js';

class ToastManager {
  constructor() {
    this.container = null;
    this.init();
  }

  init() {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }
    this.container = container;
  }

  show({ message, type = 'success', actionText = '', onAction = null, duration = 3500 }) {
    const toast = document.createElement('div');
    toast.style.cssText = `
      background-color: var(--bg-surface, #ffffff);
      color: var(--text-primary, #181818);
      border: 1px solid var(--border-subtle, #C8C3BE);
      border-radius: var(--radius-sm, 8px);
      box-shadow: var(--shadow-modal, 0 10px 25px rgba(0,0,0,0.12));
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      pointer-events: auto;
      transform: translateY(20px);
      opacity: 0;
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
      font-size: 13.5px;
      font-weight: 500;
    `;

    const dotColor = type === 'success' ? 'var(--status-success, #2A6E4E)' : 'var(--accent-rating, #D49A6A)';
    const iconHtml = `<span style="width: 8px; height: 8px; border-radius: 50%; background-color: ${dotColor}; flex-shrink: 0; display: inline-block;"></span>`;

    let actionBtnHtml = '';
    if (actionText && typeof onAction === 'function') {
      actionBtnHtml = `
        <button type="button" class="toast-action-btn" style="
          background: none;
          border: none;
          color: var(--text-primary);
          font-weight: 700;
          font-size: 13px;
          text-decoration: underline;
          cursor: pointer;
          white-space: nowrap;
          padding: 4px;
        ">
          ${actionText}
        </button>
      `;
    }

    toast.innerHTML = `
      <div style="display: flex; align-items: center; gap: 10px;">
        ${iconHtml}
        <span>${message}</span>
      </div>
      <div style="display: flex; align-items: center; gap: 8px;">
        ${actionBtnHtml}
        <button type="button" class="toast-close-btn" style="
          background: none;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          padding: 2px;
          display: flex;
        ">
          ${Icons.close(14)}
        </button>
      </div>
    `;

    this.container.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => {
      toast.style.transform = 'translateY(0)';
      toast.style.opacity = '1';
    });

    const removeToast = () => {
      toast.style.transform = 'translateY(10px)';
      toast.style.opacity = '0';
      setTimeout(() => {
        if (toast.parentElement) toast.remove();
      }, 250);
    };

    if (onAction) {
      toast.querySelector('.toast-action-btn')?.addEventListener('click', () => {
        onAction();
        removeToast();
      });
    }

    toast.querySelector('.toast-close-btn')?.addEventListener('click', removeToast);

    setTimeout(removeToast, duration);
  }
}

export const toast = new ToastManager();
