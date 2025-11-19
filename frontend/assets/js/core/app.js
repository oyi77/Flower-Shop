/**
 * Main App Initializer - Best Practice JavaScript
 * Initializes all core systems in proper order
 * SOLID: Single Responsibility - handles app initialization
 */

(function() {
  'use strict';

  class App {
    constructor() {
      this.initialized = false;
      this.init();
    }

    async init() {
      if (this.initialized) {
        console.warn('⚠️ App already initialized');
        return;
      }

      console.log('🚀 Initializing Fairy Garden App...');

      try {
        // Step 1: Load core scripts
        await this.loadCoreScripts();

        // Step 2: Initialize page loader (loads header/modal)
        await this.initPageLoader();
        
        // Ensure header is loaded before proceeding
        const headerContainer = document.getElementById('header-container');
        if (headerContainer && !headerContainer.dataset.loaded) {
          console.log('⏳ Waiting for header to load...');
          let attempts = 0;
          while (attempts < 50 && !headerContainer.dataset.loaded) {
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
          }
          if (headerContainer.dataset.loaded) {
            console.log('✅ Header loaded before navigation');
          } else {
            console.warn('⚠️ Header not loaded after waiting, proceeding anyway');
          }
        }

        // Step 3: Initialize navigation (SPA or traditional)
        this.initNavigation();

        // Step 4: Initialize page-specific scripts
        this.initPageScripts();

        this.initialized = true;
        console.log('✅ App initialized successfully');
      } catch (error) {
        console.error('❌ App initialization error:', error);
      }
    }

    async loadCoreScripts() {
      if (typeof window.scriptLoader !== 'undefined') {
        await window.scriptLoader.loadAll();
      } else {
        // Fallback: load scripts manually
        await this.loadScriptsManually();
      }
    }

    async loadScriptsManually() {
      const scripts = [
        '/assets/js/env-loader.js',
        '/assets/js/config.js',
        '/assets/js/utils/storage.js',
        '/assets/js/utils/toast.js', // Load toast early so it's available everywhere
        '/assets/js/utils/authGuard.js', // Load authGuard early for auth checks
        '/assets/js/api/client.js',
        '/assets/js/utils/errorHandler.js',
        '/assets/js/services/authService.js',
        '/assets/js/services/productService.js',
        '/assets/js/services/cartService.js',
        '/assets/js/services/orderService.js',
        '/assets/js/services/paymentService.js',
        '/assets/js/services/categoryService.js',
        '/assets/js/services/adminService.js'
      ];

      for (const src of scripts) {
        if (!document.querySelector(`script[src="${src}"]`)) {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.async = false;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
          });
        }
      }
    }

    async initPageLoader() {
      // In SPA mode, load componentLoader first
      const isSPAMode = localStorage.getItem('use_spa') !== 'false';
      
      if (isSPAMode) {
        // Load componentLoader script if not already loaded
        if (!window.componentLoader && !document.querySelector('script[src="/assets/js/core/componentLoader.js"]')) {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = '/assets/js/core/componentLoader.js';
            script.async = false;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
          });
        }

        // Wait for componentLoader to be available and load components
        let attempts = 0;
        while (attempts < 50) {
          if (window.componentLoader) {
            await window.componentLoader.loadComponents();
            // Wait a bit more for components to initialize
            await new Promise(resolve => setTimeout(resolve, 500));
            break;
          }
          await new Promise(resolve => setTimeout(resolve, 100));
          attempts++;
        }
      }

      if (typeof window.PageLoader !== 'undefined') {
        if (!window.pageLoader) {
        window.pageLoader = new window.PageLoader();
        }
        // Ensure components are loaded
        if (window.pageLoader && typeof window.pageLoader.loadComponents === 'function') {
          await window.pageLoader.loadComponents();
        }
      } else {
        // Load pageLoader script and wait for it
        await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = '/assets/js/core/pageLoader.js';
        script.async = false;
          script.onload = () => {
            // Wait for PageLoader class to be available
            let attempts = 0;
            const checkPageLoader = setInterval(() => {
              if (typeof window.PageLoader !== 'undefined') {
                clearInterval(checkPageLoader);
                if (!window.pageLoader) {
                  window.pageLoader = new window.PageLoader();
                }
                if (window.pageLoader && typeof window.pageLoader.loadComponents === 'function') {
                  window.pageLoader.loadComponents().then(resolve).catch(reject);
                } else {
                  resolve();
                }
              } else if (attempts++ > 50) {
                clearInterval(checkPageLoader);
                reject(new Error('PageLoader class not found'));
              }
            }, 100);
          };
          script.onerror = reject;
        document.head.appendChild(script);
        });
      }
    }

    initNavigation() {
      // Check if SPA mode is enabled
      const useSPA = localStorage.getItem('use_spa') !== 'false'; // Default to true
      
      if (useSPA) {
        // Initialize SPA
        if (typeof window.SPA !== 'undefined') {
          window.spa = new window.SPA();
      } else {
          // Load SPA initializer
        const script = document.createElement('script');
          script.src = '/assets/js/core/spa.js';
        script.async = false;
        document.head.appendChild(script);
        }
      } else {
        // Use traditional navigation (fallback)
        console.log('📄 Using traditional MPA navigation');
      }
    }

    initPageScripts() {
      // Get current page name
      const path = window.location.pathname;
      const pageName = path.split('/').pop().replace('.html', '') || 'index';

      // Load page-specific script if exists
      const pageScripts = {
        'index': '/assets/js/pages/script.js',
        'occasions': '/assets/js/pages/occasions.js',
        'search': '/assets/js/pages/search.js',
        'product-detail': '/assets/js/pages/product-detail.js',
        'checkout': '/assets/js/pages/checkout.js',
        'admin': '/assets/js/pages/admin.js'
      };

      const scriptPath = pageScripts[pageName];
      if (scriptPath && !document.querySelector(`script[src="${scriptPath}"]`)) {
        const script = document.createElement('script');
        script.src = scriptPath;
        script.async = true;
        document.body.appendChild(script);
      }
    }
  }

  // Initialize app
  if (typeof window.App === 'undefined') {
    window.App = App;
    
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        window.app = new App();
      });
    } else {
      window.app = new App();
    }
  }
})();

