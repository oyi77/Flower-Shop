/**
 * SPA Initializer - Initializes Single Page Application
 * SOLID: Single Responsibility - SPA initialization only
 */

(function() {
  'use strict';

  class SPA {
    constructor() {
      this.initialized = false;
      this.router = null;
      this.init();
    }

    async init() {
      if (this.initialized) {
        console.warn('⚠️ SPA already initialized');
        return;
      }

      console.log('🚀 Initializing SPA...');

      try {
        // Step 1: Initialize core managers
        await this.initializeManagers();

        // Step 2: Initialize router
        await this.initializeRouter();

        // Step 3: Setup route guards
        this.setupGuards();

        // Step 4: Initialize PageLoader
        this.initializePageLoader();

        this.initialized = true;
        console.log('✅ SPA initialized successfully');
      } catch (error) {
        console.error('❌ SPA initialization error:', error);
        // Fallback to traditional navigation
        this.fallbackToMPA();
      }
    }

    async initializeManagers() {
      // Ensure managers are loaded
      const managers = [
        '/assets/js/core/stateManager.js',
        '/assets/js/core/pageManager.js',
        '/assets/js/core/transitionManager.js',
        '/assets/js/core/componentLoader.js'
      ];

      for (const src of managers) {
        if (!document.querySelector(`script[src="${src}"]`)) {
          await this.loadScript(src);
        }
      }

      // Wait for managers to initialize
      let attempts = 0;
      while (attempts < 50) {
        if (window.stateManager && window.pageManager && window.transitionManager && window.componentLoader) {
          break;
        }
        await new Promise(resolve => setTimeout(resolve, 100));
        attempts++;
      }

      if (!window.stateManager || !window.pageManager || !window.transitionManager) {
        throw new Error('Failed to initialize managers');
      }

      // Load components FIRST (before PageLoader tries to use them)
      if (window.componentLoader) {
        await window.componentLoader.loadComponents();
        // Wait a bit more to ensure components are fully initialized
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      // Ensure header is loaded before proceeding
      const headerContainer = document.getElementById('header-container');
      if (headerContainer) {
        // Try to load header if PageLoader is available
        if (window.pageLoader && typeof window.pageLoader.loadHeader === 'function') {
          await window.pageLoader.loadHeader();
        }
        // Wait for header to be loaded
        let attempts = 0;
        while (attempts < 50 && !headerContainer.dataset.loaded) {
          await new Promise(resolve => setTimeout(resolve, 100));
          attempts++;
        }
        if (headerContainer.dataset.loaded) {
          console.log('✅ Header loaded before SPA initialization');
        } else {
          console.warn('⚠️ Header not loaded after waiting, proceeding anyway');
        }
      }

      // Load page controllers
      await this.loadPageControllers();

      // Load optimizer
      await this.loadOptimizer();
    }

    async loadPageControllers() {
      const pageControllers = [
        '/assets/js/pages/HomePage.js',
        '/assets/js/pages/SearchPage.js',
        '/assets/js/pages/OccasionsPage.js',
        '/assets/js/pages/AboutPage.js'
      ];

      for (const src of pageControllers) {
        if (!document.querySelector(`script[src="${src}"]`)) {
          await this.loadScript(src);
        }
      }
    }

    async loadOptimizer() {
      if (!document.querySelector('script[src="/assets/js/core/spaOptimizer.js"]')) {
        await this.loadScript('/assets/js/core/spaOptimizer.js');
      }
    }

    async initializeRouter() {
      // Load router
      if (!document.querySelector('script[src="/assets/js/core/router.js"]')) {
        await this.loadScript('/assets/js/core/router.js');
      }

      // Load routes
      if (!document.querySelector('script[src="/assets/js/core/routes.js"]')) {
        await this.loadScript('/assets/js/core/routes.js');
      }

      // Wait for Router class
      let attempts = 0;
      while (attempts < 50) {
        if (window.Router && window.ROUTES) {
          break;
        }
        await new Promise(resolve => setTimeout(resolve, 100));
        attempts++;
      }

      if (!window.Router || !window.ROUTES) {
        throw new Error('Failed to load router');
      }

      // Create router instance
      this.router = new window.Router();

      // Register all routes
      window.ROUTES.forEach(routeConfig => {
        this.router.register(routeConfig.path, routeConfig);
      });

      window.router = this.router;
      console.log(`✅ Router initialized with ${window.ROUTES.length} routes`);
      
      // Don't clean up on initial load - let the router handle it after content is loaded
      // This prevents removing sections that are actively loading products
      
      // Initialize router (set up event listeners)
      this.router.init();
      
      // Start initial navigation after routes are registered
      const initialPath = window.location.pathname + window.location.search;
      if (initialPath === '/' || initialPath === '/index.html') {
        this.router.navigate('/', false);
      } else {
        this.router.navigate(initialPath, false);
      }
    }

    setupGuards() {
      // Auth guard
      this.router.beforeEach(async (route, params) => {
        if (route.requiresAuth || route.requiresAdmin) {
          const isAuthenticated = this.router.checkAuth();
          if (!isAuthenticated) {
            const returnPath = window.location.pathname + window.location.search;
            this.router.redirectToLogin(returnPath);
            return false; // Cancel navigation
          }

          if (route.requiresAdmin) {
            const isAdmin = this.router.checkAdmin();
            if (!isAdmin) {
              // Don't show alert, just log and redirect
              console.warn('🚫 Admin access required');
              if (window.transitionManager && typeof window.transitionManager.showError === 'function') {
                window.transitionManager.showError('Access denied. Admin privileges required.');
              }
              this.router.go('/');
              return false;
            }
          }
        }
        return true; // Continue navigation
      });

      // Update state on route change
      this.router.afterEach((route, params) => {
        if (window.stateManager) {
          window.stateManager.setState('currentRoute', {
            name: route.name,
            path: route.path,
            params
          });
        }
      });
    }

    initializePageLoader() {
      // PageLoader will handle header/modal loading
      if (window.PageLoader && !window.pageLoader) {
        window.pageLoader = new window.PageLoader();
      }
    }

    loadScript(src) {
      return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = false;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }

    fallbackToMPA() {
      console.warn('⚠️ Falling back to MPA mode');
      // Remove SPA event listeners
      // Let traditional navigation handle it
    }
  }

  // Initialize SPA
  if (typeof window.SPA === 'undefined') {
    window.SPA = SPA;
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        window.spa = new SPA();
      });
    } else {
      window.spa = new SPA();
    }
  }
})();

