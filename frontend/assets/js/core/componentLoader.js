/**
 * Component Loader - Loads component scripts
 * SOLID: Single Responsibility - component script loading only
 */

(function() {
  'use strict';

  class ComponentLoader {
    constructor() {
      this.loadedComponents = new Set();
    }

    /**
     * Load component scripts
     * @returns {Promise<void>}
     */
    async loadComponents() {
      // Load toast utility first (components may use it)
      if (!window.toast && !document.querySelector('script[src="/assets/js/utils/toast.js"]')) {
        await this.loadComponent('/assets/js/utils/toast.js');
      }

      const components = [
        '/assets/js/components/Header.js',
        '/assets/js/components/Modal.js',
        '/assets/js/components/ProductCard.js',
        '/assets/js/components/ProductGrid.js',
        '/assets/js/components/LoadingSpinner.js'
      ];

      const loadPromises = components.map(src => this.loadComponent(src));
      await Promise.all(loadPromises);
      console.log('✅ All components loaded');
    }

    /**
     * Load a single component
     * @param {string} src - Component script path
     * @returns {Promise<void>}
     */
    loadComponent(src) {
      if (this.loadedComponents.has(src)) {
        return Promise.resolve();
      }

      return new Promise((resolve, reject) => {
        // Check if already in DOM
        if (document.querySelector(`script[src="${src}"]`)) {
          this.loadedComponents.add(src);
          resolve();
          return;
        }

        const script = document.createElement('script');
        script.src = src;
        script.async = false;
        
        script.onload = () => {
          this.loadedComponents.add(src);
          console.log(`✅ Component loaded: ${src}`);
          resolve();
        };
        
        script.onerror = () => {
          console.error(`❌ Failed to load component: ${src}`);
          reject(new Error(`Failed to load component: ${src}`));
        };

        document.head.appendChild(script);
      });
    }

    /**
     * Check if component is loaded
     * @param {string} componentName - Component class name
     * @returns {boolean}
     */
    isComponentLoaded(componentName) {
      return typeof window[componentName] !== 'undefined';
    }
  }

  // Initialize singleton
  if (typeof window.ComponentLoader === 'undefined') {
    window.ComponentLoader = ComponentLoader;
    window.componentLoader = new ComponentLoader();
  }
})();

