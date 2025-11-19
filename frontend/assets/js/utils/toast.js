/**
 * Toast Notification Utility
 * Reusable toast notifications for success, error, warning, and info messages
 */

(function() {
  'use strict';

  // Prevent redeclaration
  if (typeof window.Toast !== 'undefined') {
    return;
  }

  class Toast {
    constructor() {
      this.container = null;
      this.toasts = [];
      this.maxToasts = 5;
      this.init();
    }

    /**
     * Initialize toast container
     */
    init() {
      // Create container if it doesn't exist
      let container = document.getElementById('toast-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          z-index: 100001;
          display: flex;
          flex-direction: column;
          gap: 10px;
          pointer-events: none;
        `;
        document.body.appendChild(container);
      }
      this.container = container;
    }

    /**
     * Show toast notification
     * @param {string} message - Message to display
     * @param {string} type - Type: 'success', 'error', 'warning', 'info'
     * @param {number} duration - Duration in milliseconds (default: 3000)
     */
    show(message, type = 'info', duration = 3000) {
      if (!this.container) {
        this.init();
      }

      // Remove oldest toast if max reached
      if (this.toasts.length >= this.maxToasts) {
        const oldestToast = this.toasts.shift();
        if (oldestToast && oldestToast.element) {
          this.removeToast(oldestToast.element);
        }
      }

      // Create toast element
      const toast = document.createElement('div');
      toast.className = `toast toast-${type}`;
      
      // Set styles based on type
      const styles = this.getStylesForType(type);
      Object.assign(toast.style, styles.base);
      
      // Add icon and message
      const icon = this.getIconForType(type);
      toast.innerHTML = `
        <div class="toast-content">
          <span class="toast-icon">${icon}</span>
          <span class="toast-message">${this.escapeHtml(message)}</span>
          <button class="toast-close" aria-label="Close">&times;</button>
        </div>
      `;

      // Add to container
      this.container.appendChild(toast);
      
      // Add to tracking array
      const toastData = {
        element: toast,
        timer: null,
        type
      };
      this.toasts.push(toastData);

      // Animate in
      requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(0)';
      });

      // Close button handler
      const closeBtn = toast.querySelector('.toast-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          this.removeToast(toast);
        });
      }

      // Auto remove after duration
      if (duration > 0) {
        toastData.timer = setTimeout(() => {
          this.removeToast(toast);
        }, duration);
      }

      return toast;
    }

    /**
     * Show success toast
     */
    success(message, duration = 3000) {
      return this.show(message, 'success', duration);
    }

    /**
     * Show error toast
     */
    error(message, duration = 5000) {
      return this.show(message, 'error', duration);
    }

    /**
     * Show warning toast
     */
    warning(message, duration = 4000) {
      return this.show(message, 'warning', duration);
    }

    /**
     * Show info toast
     */
    info(message, duration = 3000) {
      return this.show(message, 'info', duration);
    }

    /**
     * Remove toast
     */
    removeToast(toastElement) {
      if (!toastElement || !toastElement.parentNode) {
        return;
      }

      // Find and remove from tracking array
      const index = this.toasts.findIndex(t => t.element === toastElement);
      if (index !== -1) {
        const toastData = this.toasts[index];
        if (toastData.timer) {
          clearTimeout(toastData.timer);
        }
        this.toasts.splice(index, 1);
      }

      // Animate out
      toastElement.style.opacity = '0';
      toastElement.style.transform = 'translateX(100%)';
      
      setTimeout(() => {
        if (toastElement.parentNode) {
          toastElement.remove();
        }
      }, 300);
    }

    /**
     * Clear all toasts
     */
    clear() {
      this.toasts.forEach(toastData => {
        if (toastData.timer) {
          clearTimeout(toastData.timer);
        }
        if (toastData.element && toastData.element.parentNode) {
          toastData.element.remove();
        }
      });
      this.toasts = [];
    }

    /**
     * Get styles for toast type
     */
    getStylesForType(type) {
      const baseStyles = {
        base: {
          background: '#fff',
          color: '#333',
          padding: '15px 20px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          maxWidth: '400px',
          minWidth: '300px',
          opacity: '0',
          transform: 'translateX(100%)',
          transition: 'all 0.3s ease-in-out',
          pointerEvents: 'auto',
          display: 'flex',
          alignItems: 'center',
          fontSize: '14px',
          lineHeight: '1.5'
        }
      };

      const typeStyles = {
        success: {
          background: '#27ae60',
          color: '#fff',
          borderLeft: '4px solid #229954'
        },
        error: {
          background: '#e74c3c',
          color: '#fff',
          borderLeft: '4px solid #c0392b'
        },
        warning: {
          background: '#f39c12',
          color: '#fff',
          borderLeft: '4px solid #e67e22'
        },
        info: {
          background: '#3498db',
          color: '#fff',
          borderLeft: '4px solid #2980b9'
        }
      };

      return {
        base: {
          ...baseStyles.base,
          ...(typeStyles[type] || typeStyles.info)
        }
      };
    }

    /**
     * Get icon for toast type
     */
    getIconForType(type) {
      const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
      };
      return icons[type] || icons.info;
    }

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }
  }

  // Initialize singleton
  const toastInstance = new Toast();
  window.Toast = Toast;
  window.toast = toastInstance;

  // Add CSS styles
  if (!document.getElementById('toast-styles')) {
    const style = document.createElement('style');
    style.id = 'toast-styles';
    style.textContent = `
      .toast-content {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
      }
      
      .toast-icon {
        font-size: 18px;
        font-weight: bold;
        flex-shrink: 0;
      }
      
      .toast-message {
        flex: 1;
        word-wrap: break-word;
      }
      
      .toast-close {
        background: none;
        border: none;
        color: inherit;
        font-size: 20px;
        cursor: pointer;
        padding: 0;
        margin-left: 8px;
        opacity: 0.7;
        transition: opacity 0.2s;
        flex-shrink: 0;
        line-height: 1;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      
      .toast-close:hover {
        opacity: 1;
      }
      
      /* Responsive */
      @media (max-width: 768px) {
        #toast-container {
          top: 10px;
          right: 10px;
          left: 10px;
        }
        
        .toast {
          min-width: auto !important;
          max-width: 100% !important;
        }
      }
    `;
    document.head.appendChild(style);
  }
})();

