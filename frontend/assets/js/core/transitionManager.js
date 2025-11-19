/**
 * Transition Manager - Handles page transitions and animations
 * SOLID: Single Responsibility - handles only transitions
 * DRY: Centralized transition logic
 */

(function() {
  'use strict';

  class TransitionManager {
    constructor() {
      this.currentTransition = null;
      this.transitionContainer = null;
      this.init();
    }

    init() {
      // Create transition container if it doesn't exist
      if (!document.getElementById('spa-transition-container')) {
        this.transitionContainer = document.createElement('div');
        this.transitionContainer.id = 'spa-transition-container';
        this.transitionContainer.style.cssText = `
          position: relative;
          width: 100%;
          min-height: 100vh;
        `;
        document.body.appendChild(this.transitionContainer);
      } else {
        this.transitionContainer = document.getElementById('spa-transition-container');
      }
    }

    /**
     * Perform page transition
     * @param {HTMLElement} fromElement - Current page element
     * @param {HTMLElement} toElement - New page element
     * @param {string} type - Transition type ('fade', 'slide', 'scale', 'none')
     * @param {number} duration - Transition duration in ms
     * @returns {Promise<void>}
     */
    async transition(fromElement, toElement, type = 'fade', duration = 300) {
      // Cancel any ongoing transition
      if (this.currentTransition) {
        await this.currentTransition;
      }

      return new Promise((resolve) => {
        this.currentTransition = this.performTransition(fromElement, toElement, type, duration, resolve);
      });
    }

    /**
     * Perform the actual transition
     * @private
     */
    performTransition(fromElement, toElement, type, duration, resolve) {
      return new Promise((innerResolve) => {
        // If no transition, just swap
        if (type === 'none' || duration === 0) {
          if (fromElement) fromElement.remove();
          if (toElement) {
            this.transitionContainer.appendChild(toElement);
            toElement.style.display = 'block';
          }
          innerResolve();
          resolve();
          return;
        }

        // Prepare elements
        if (toElement) {
          toElement.style.display = 'block';
          this.transitionContainer.appendChild(toElement);
        }

        // Apply transition styles
        const transitionStyle = this.getTransitionStyle(type);
        
        if (fromElement) {
          fromElement.style.transition = `all ${duration}ms ease-in-out`;
          Object.assign(fromElement.style, transitionStyle.exit);
        }

        if (toElement) {
          toElement.style.transition = `all ${duration}ms ease-in-out`;
          Object.assign(toElement.style, transitionStyle.enter);
        }

        // Trigger transition
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (fromElement) {
              Object.assign(fromElement.style, transitionStyle.exitActive);
            }
            if (toElement) {
              Object.assign(toElement.style, transitionStyle.enterActive);
            }
          });
        });

        // Clean up after transition
        setTimeout(() => {
          if (fromElement) {
            fromElement.remove();
          }
          if (toElement) {
            // Reset styles
            toElement.style.opacity = '';
            toElement.style.transform = '';
            toElement.style.transition = '';
          }
          innerResolve();
          resolve();
        }, duration);
      });
    }

    /**
     * Get transition style based on type
     * @private
     */
    getTransitionStyle(type) {
      const styles = {
        fade: {
          enter: { opacity: '0' },
          enterActive: { opacity: '1' },
          exit: { opacity: '1' },
          exitActive: { opacity: '0' }
        },
        slide: {
          enter: { opacity: '0', transform: 'translateX(100%)' },
          enterActive: { opacity: '1', transform: 'translateX(0)' },
          exit: { opacity: '1', transform: 'translateX(0)' },
          exitActive: { opacity: '0', transform: 'translateX(-100%)' }
        },
        slideLeft: {
          enter: { opacity: '0', transform: 'translateX(-100%)' },
          enterActive: { opacity: '1', transform: 'translateX(0)' },
          exit: { opacity: '1', transform: 'translateX(0)' },
          exitActive: { opacity: '0', transform: 'translateX(100%)' }
        },
        scale: {
          enter: { opacity: '0', transform: 'scale(0.9)' },
          enterActive: { opacity: '1', transform: 'scale(1)' },
          exit: { opacity: '1', transform: 'scale(1)' },
          exitActive: { opacity: '0', transform: 'scale(1.1)' }
        }
      };

      return styles[type] || styles.fade;
    }

    /**
     * Show loading overlay
     */
    showLoading(message = 'Loading...') {
      let loading = document.getElementById('spa-loading');
      
      if (!loading) {
        loading = document.createElement('div');
        loading.id = 'spa-loading';
        loading.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(255, 255, 255, 0.9);
          z-index: 99999;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          opacity: 0;
          transition: opacity 0.2s ease-in-out;
        `;
        document.body.appendChild(loading);
      }

      loading.innerHTML = `
        <div style="
          width: 50px;
          height: 50px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid #3498db;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        "></div>
        <p style="margin-top: 20px; color: #666; font-size: 16px;">${message}</p>
        <style>
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        </style>
      `;

      loading.style.display = 'flex';
      requestAnimationFrame(() => {
        loading.style.opacity = '1';
      });
    }

    /**
     * Hide loading overlay
     */
    hideLoading() {
      const loading = document.getElementById('spa-loading');
      if (loading) {
        loading.style.opacity = '0';
        setTimeout(() => {
          loading.style.display = 'none';
        }, 200);
      }
    }

    /**
     * Show error message
     */
    showError(message, duration = 5000) {
      // Use toast notification if available (preferred)
      if (window.toast && typeof window.toast.error === 'function') {
        window.toast.error(message, duration);
        return;
      }

      // Fallback to legacy error display
      let error = document.getElementById('spa-error');
      
      if (!error) {
        error = document.createElement('div');
        error.id = 'spa-error';
        error.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: #e74c3c;
          color: white;
          padding: 15px 20px;
          border-radius: 5px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          z-index: 100000;
          max-width: 400px;
          opacity: 0;
          transform: translateX(100%);
          transition: all 0.3s ease-in-out;
        `;
        document.body.appendChild(error);
      }

      error.textContent = message;
      error.style.display = 'block';
      
      requestAnimationFrame(() => {
        error.style.opacity = '1';
        error.style.transform = 'translateX(0)';
      });

      setTimeout(() => {
        error.style.opacity = '0';
        error.style.transform = 'translateX(100%)';
        setTimeout(() => {
          error.style.display = 'none';
        }, 300);
      }, duration);
    }
  }

  // Initialize singleton
  if (typeof window.TransitionManager === 'undefined') {
    window.TransitionManager = TransitionManager;
    window.transitionManager = new TransitionManager();
  }
})();

