/**
 * LoadingSpinner Component - Reusable loading indicator
 * SOLID: Single Responsibility - loading indicator only
 */

(function() {
  'use strict';

  class LoadingSpinner {
    /**
     * Create loading spinner element
     * @param {Object} options - Spinner options
     * @returns {HTMLElement} Spinner element
     */
    static create(options = {}) {
      const {
        size = 'medium',
        color = '#3498db',
        message = '',
        fullscreen = false
      } = options;

      const sizes = {
        small: '30px',
        medium: '50px',
        large: '70px'
      };

      const spinnerSize = sizes[size] || sizes.medium;

      const spinner = document.createElement('div');
      spinner.className = 'loading-spinner';
      
      if (fullscreen) {
        spinner.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(255, 255, 255, 0.9);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          z-index: 99999;
        `;
      } else {
        spinner.style.cssText = `
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          padding: 20px;
        `;
      }

      spinner.innerHTML = `
        <div class="spinner" style="
          width: ${spinnerSize};
          height: ${spinnerSize};
          border: 4px solid #f3f3f3;
          border-top: 4px solid ${color};
          border-radius: 50%;
          animation: spin 1s linear infinite;
        "></div>
        ${message ? `<p style="margin-top: 15px; color: #666; font-size: 14px;">${message}</p>` : ''}
        <style>
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        </style>
      `;

      return spinner;
    }

    /**
     * Show loading spinner in container
     * @param {HTMLElement} container - Container element
     * @param {Object} options - Spinner options
     * @returns {HTMLElement} Spinner element
     */
    static show(container, options = {}) {
      const spinner = this.create(options);
      if (container) {
        container.appendChild(spinner);
      } else {
        document.body.appendChild(spinner);
      }
      return spinner;
    }

    /**
     * Hide loading spinner
     * @param {HTMLElement} spinner - Spinner element to remove
     */
    static hide(spinner) {
      if (spinner && spinner.parentNode) {
        spinner.parentNode.removeChild(spinner);
      }
    }
  }

  // Export component
  if (typeof window.LoadingSpinner === 'undefined') {
    window.LoadingSpinner = LoadingSpinner;
  }
})();

