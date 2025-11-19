/**
 * Script Loader Utility - Best Practice JavaScript
 * Ensures proper loading order of dependencies
 * SOLID: Single Responsibility - handles only script loading
 * DRY: Centralized script loading logic
 */

(function() {
  'use strict';

  class ScriptLoader {
    constructor() {
      this.loadedScripts = new Set();
      this.loadingPromises = new Map();
    }

    /**
     * Load scripts in order
     * @param {Array<string>} scripts - Array of script paths
     * @returns {Promise<void>}
     */
    async loadScripts(scripts) {
      for (const script of scripts) {
        await this.loadScript(script);
      }
    }

    /**
     * Load a single script
     * @param {string} src - Script path
     * @returns {Promise<void>}
     */
    loadScript(src) {
      // Return existing promise if already loading
      if (this.loadingPromises.has(src)) {
        return this.loadingPromises.get(src);
      }

      // Return immediately if already loaded
      if (this.loadedScripts.has(src)) {
        return Promise.resolve();
      }

      // Check if script already exists in DOM
      const existingScript = document.querySelector(`script[src="${src}"]`);
      if (existingScript) {
        this.loadedScripts.add(src);
        return Promise.resolve();
      }

      // Create promise for loading
      const promise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = false; // Load in order
        
        script.onload = () => {
          this.loadedScripts.add(src);
          this.loadingPromises.delete(src);
          console.log(`✅ Script loaded: ${src}`);
          resolve();
        };

        script.onerror = () => {
          this.loadingPromises.delete(src);
          console.error(`❌ Failed to load script: ${src}`);
          reject(new Error(`Failed to load script: ${src}`));
        };

        document.head.appendChild(script);
      });

      this.loadingPromises.set(src, promise);
      return promise;
    }

    /**
     * Load core scripts in correct order
     */
    async loadCoreScripts() {
      const coreScripts = [
        '/assets/js/env-loader.js',
        '/assets/js/config.js',
        '/assets/js/utils/storage.js',
        '/assets/js/utils/toast.js', // Load toast early so it's available everywhere
        '/assets/js/utils/authGuard.js', // Load authGuard early for auth checks
        '/assets/js/api/client.js',
        '/assets/js/utils/errorHandler.js'
      ];

      await this.loadScripts(coreScripts);
    }

    /**
     * Load service scripts
     */
    async loadServiceScripts() {
      const serviceScripts = [
        '/assets/js/services/authService.js',
        '/assets/js/services/productService.js',
        '/assets/js/services/cartService.js',
        '/assets/js/services/orderService.js',
        '/assets/js/services/paymentService.js',
        '/assets/js/services/categoryService.js',
        '/assets/js/services/adminService.js'
      ];

      await this.loadScripts(serviceScripts);
    }

    /**
     * Load all required scripts
     */
    async loadAll() {
      try {
        await this.loadCoreScripts();
        await this.loadServiceScripts();
        console.log('✅ All scripts loaded');
      } catch (error) {
        console.error('❌ Error loading scripts:', error);
        throw error;
      }
    }

    /**
     * Check if script is loaded
     * @param {string} src - Script path
     * @returns {boolean}
     */
    isLoaded(src) {
      return this.loadedScripts.has(src);
    }

    /**
     * Reset loaded scripts (useful for testing)
     */
    reset() {
      this.loadedScripts.clear();
      this.loadingPromises.clear();
    }
  }

  // Initialize script loader
  if (typeof window.ScriptLoader === 'undefined') {
    window.ScriptLoader = ScriptLoader;
    window.scriptLoader = new ScriptLoader();
  }
})();

