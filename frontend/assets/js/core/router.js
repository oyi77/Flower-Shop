/**
 * Router - Enhanced SPA Router with route guards and navigation
 * SOLID: Single Responsibility - handles only routing
 * DRY: Centralized routing logic
 */

(function() {
  'use strict';

  class Router {
    constructor() {
      this.routes = new Map();
      this.middlewares = [];
      this.currentRoute = null;
      this.currentPageController = null;
      this.beforeEachHooks = [];
      this.afterEachHooks = [];
      this.initialized = false;
      // Don't call init() here - let SPA initialize it after routes are registered
    }

    init() {
      if (this.initialized) {
        console.warn('⚠️ Router already initialized');
        return;
      }

      this.initialized = true;

      // Clean up any existing content outside SPA containers on initial load
      this.cleanupExistingContent();

      // Handle browser navigation (back/forward)
      window.addEventListener('popstate', (e) => {
        this.handlePopState(e);
      });

      // Intercept link clicks
      document.addEventListener('click', (e) => {
        this.handleLinkClick(e);
      });

      console.log('✅ Router event listeners attached');
    }

    /**
     * Clean up existing content outside SPA containers
     * @private
     */
    cleanupExistingContent() {
      // Don't clean up on router init - let renderPage handle it after content is loaded
      // This prevents removing sections that are actively loading products
      console.log('🧹 Router: Cleanup will happen during page rendering');
    }

    /**
     * Register a route
     * @param {string} path - Route path (supports params like :id)
     * @param {Object} config - Route configuration
     */
    register(path, config) {
      const route = {
        path,
        pattern: this.pathToRegex(path),
        params: this.extractParams(path),
        handler: config.handler || null,
        name: config.name || null,
        public: config.public !== false,
        requiresAuth: config.requiresAuth || false,
        requiresAdmin: config.requiresAdmin || false,
        meta: config.meta || {},
        transition: config.transition || 'fade'
      };

      this.routes.set(path, route);
      console.log(`✅ Registered route: ${path}`);
    }

    /**
     * Convert path to regex pattern
     * @private
     */
    pathToRegex(path) {
      const pattern = path
        .replace(/\//g, '\\/')
        .replace(/:(\w+)/g, '([^/]+)');
      return new RegExp(`^${pattern}$`);
    }

    /**
     * Extract parameter names from path
     * @private
     */
    extractParams(path) {
      const params = [];
      const matches = path.matchAll(/:(\w+)/g);
      for (const match of matches) {
        params.push(match[1]);
      }
      return params;
    }

    /**
     * Match route against path
     * @param {string} pathname - Path to match
     * @returns {Object|null} Matched route with params
     */
    matchRoute(pathname) {
      // Normalize pathname
      const normalized = this.normalizePath(pathname);

      for (const [routePath, route] of this.routes) {
        const match = normalized.match(route.pattern);
        if (match) {
          const params = {};
          route.params.forEach((paramName, index) => {
            params[paramName] = match[index + 1];
          });

          return {
            route,
            params,
            pathname: normalized
          };
        }
      }

      // Try exact match
      if (this.routes.has(normalized)) {
        return {
          route: this.routes.get(normalized),
          params: {},
          pathname: normalized
        };
      }

      return null;
    }

    /**
     * Normalize path
     * @private
     */
    normalizePath(path) {
      // Remove query string for matching
      const [pathname] = path.split('?');
      
      // Ensure leading slash
      if (!pathname.startsWith('/')) {
        return '/' + pathname;
      }

      // Default to index.html for root
      if (pathname === '/' || pathname === '') {
        return '/index.html';
      }

      // Ensure .html extension for internal pages
      if (!pathname.includes('.') && !pathname.endsWith('/')) {
        return pathname + '.html';
      }

      return pathname;
    }

    /**
     * Navigate to a route
     * @param {string} path - Path to navigate to
     * @param {boolean} pushState - Whether to push to history
     * @returns {Promise<void>}
     */
    async navigate(path, pushState = true) {
      try {
        // Extract pathname and query
        const url = new URL(path, window.location.origin);
        const pathname = url.pathname;
        const query = url.search;

        // Match route
        const match = this.matchRoute(pathname);
        
        if (!match) {
          console.warn(`⚠️ No route found for: ${pathname}`);
          // Try to find home route
          const homeMatch = this.matchRoute('/') || this.matchRoute('/index.html');
          if (homeMatch) {
            console.log('🔄 Redirecting to home');
            this.navigate('/', pushState);
          } else {
            console.error('❌ No routes available, falling back to full page reload');
            window.location.href = path;
          }
          return;
        }

        const { route, params } = match;

        // Run before each hooks
        for (const hook of this.beforeEachHooks) {
          const result = await hook(route, params);
          if (result === false) {
            console.log('🚫 Navigation cancelled by beforeEach hook');
            return;
          }
        }

        // Check authentication
        if (route.requiresAuth || route.requiresAdmin) {
          const isAuthenticated = this.checkAuth();
          if (!isAuthenticated) {
            console.log('🔒 Authentication required, opening login modal');
            await this.redirectToLogin(path);
            return;
          }

          if (route.requiresAdmin) {
            const isAdmin = this.checkAdmin();
            if (!isAdmin) {
              console.log('🚫 Admin access required');
              this.showError('Access denied. Admin privileges required.');
              return;
            }
          }
        }

        // Update URL
        if (pushState) {
          window.history.pushState(
            { path: pathname + query, route: route.name, params },
            '',
            pathname + query
          );
        }

        // Update current route
        this.currentRoute = { route, params, pathname, query };

        // Load page
        await this.loadRoute(route, params, query);

        // Run after each hooks
        for (const hook of this.afterEachHooks) {
          await hook(route, params);
        }

      } catch (error) {
        console.error('❌ Navigation error:', error);
        this.showError('Failed to load page. Please try again.');
      }
    }

    /**
     * Load route handler
     * @private
     */
    async loadRoute(route, params, query) {
      // Show loading
      if (window.transitionManager) {
        window.transitionManager.showLoading('Loading page...');
      }

      try {
        // If route has handler function, use it
        if (route.handler && typeof route.handler === 'function') {
          await route.handler(params, query);
          return;
        }

        // Try to use page controller first
        const pageController = this.getPageController(route.name);
        if (pageController) {
          await this.renderPageWithController(pageController, route, params, query);
          return;
        }

        // Otherwise, load page via PageManager
        if (window.pageManager) {
          // Use route path for loading
          const pagePath = route.path || `/${route.name}.html`;
          const pageData = await window.pageManager.loadPage(pagePath, true);
          await this.renderPage(pageData, route.transition || 'fade');
        } else {
          // Fallback to full page reload
          const pagePath = route.path || `/${route.name}.html`;
          window.location.href = pagePath + query;
        }
      } finally {
        if (window.transitionManager) {
          window.transitionManager.hideLoading();
        }
      }
    }

    /**
     * Get page controller class
     * @private
     */
    getPageController(routeName) {
      const controllerMap = {
        'home': 'HomePage',
        'search': 'SearchPage',
        'occasions': 'OccasionsPage',
        'about': 'AboutPage',
        'product-detail': 'ProductDetailPage',
        'cart': 'CartPage',
        'checkout': 'CheckoutPage',
        'profile': 'ProfilePage',
        'admin': 'AdminPage',
        'admin-order': 'AdminOrderPage'
      };

      const controllerName = controllerMap[routeName];
      return controllerName && window[controllerName] ? window[controllerName] : null;
    }

    /**
     * Render page using page controller
     * @private
     */
    async renderPageWithController(PageControllerClass, route, params, query) {
      // Ensure header is loaded before rendering page content
      const headerContainer = document.querySelector('#header-container');
      if (headerContainer && !headerContainer.dataset.loaded) {
        console.log('⏳ Waiting for header to load before rendering page...');
        // Try to load header if PageLoader is available
        if (window.pageLoader && typeof window.pageLoader.loadHeader === 'function') {
          await window.pageLoader.loadHeader();
        }
        // Wait a bit more for header to render
        let attempts = 0;
        while (attempts < 30 && !headerContainer.dataset.loaded) {
          await new Promise(resolve => setTimeout(resolve, 100));
          attempts++;
        }
      }

      // Get or create transition container
      let transitionContainer = document.querySelector('#spa-transition-container');
      if (!transitionContainer) {
        transitionContainer = document.createElement('div');
        transitionContainer.id = 'spa-transition-container';
        transitionContainer.style.cssText = 'position: relative; width: 100%; min-height: 100vh;';
        // Insert after header/auth containers (NEVER replace them)
        const headerContainer = document.querySelector('#header-container');
        const authContainer = document.querySelector('#auth-container');
        if (headerContainer) {
          // Insert after header or auth container
          const insertAfter = authContainer || headerContainer;
          if (insertAfter.nextSibling) {
            insertAfter.parentNode.insertBefore(transitionContainer, insertAfter.nextSibling);
          } else {
            insertAfter.parentNode.appendChild(transitionContainer);
          }
        } else {
          document.body.appendChild(transitionContainer);
        }
      }

      // Get or create page content container
      // Remove any existing duplicate containers first
      const existingContainers = transitionContainer.querySelectorAll('#spa-page-content');
      if (existingContainers.length > 1) {
        console.log('🧹 Removing duplicate spa-page-content containers');
        // Keep the first one, remove others
        for (let i = 1; i < existingContainers.length; i++) {
          existingContainers[i].remove();
        }
      }
      
      let pageContainer = transitionContainer.querySelector('#spa-page-content');
      if (!pageContainer) {
        pageContainer = document.createElement('div');
        pageContainer.id = 'spa-page-content';
        pageContainer.style.cssText = 'display: block;';
        transitionContainer.appendChild(pageContainer);
      }

      // Unmount previous page controller
      if (this.currentPageController && typeof this.currentPageController.unmount === 'function') {
        this.currentPageController.unmount();
      }

      // Load page HTML first to get structure
      const pagePath = route.path || `/${route.name}.html`;
      let pageData = null;
      
      if (window.pageManager) {
        pageData = await window.pageManager.loadPage(pagePath, true);
        
        // Update title and meta
        document.title = pageData.title;
        window.pageManager.updateMetaTags(pageData.metaTags);

        // For pages with controllers, let the controller handle rendering
        // Only set basic structure if needed (but controllers will override)
        // Load styles
        window.pageManager.loadStyles(pageData.styles);
      }

      // For HomePage, preserve existing content if it exists (hero, promises sections)
      // For other pages, clear container to prevent duplicates
      const isHomePage = PageControllerClass === window.HomePage;
      
      // Check if container already has content (sections from initial HTML load)
      const hasExistingContent = pageContainer.children.length > 0;
      const hasHeroSection = pageContainer.querySelector('.hero') !== null;
      const hasPromisesSection = pageContainer.querySelector('.promises') !== null;
      
      if (isHomePage && (hasExistingContent || hasHeroSection || hasPromisesSection)) {
        // Home page with existing content - preserve it (don't clear)
        console.log('🏠 HomePage: Preserving existing content (hero, promises, etc.)');
      } else {
        // Clear container for non-home pages or if container is empty
        pageContainer.innerHTML = '';
        
        // If home page and container was empty, load initial content from pageData
        if (isHomePage && pageData && pageData.content) {
          const tempDiv = document.createElement('div');
          tempDiv.innerHTML = pageData.content;
          const sections = Array.from(tempDiv.querySelectorAll('section'));
          const footer = tempDiv.querySelector('footer');
          sections.forEach(s => pageContainer.appendChild(s.cloneNode(true)));
          if (footer) pageContainer.appendChild(footer.cloneNode(true));
          console.log('🏠 HomePage: Loaded initial content from pageData');
        }
      }

      // Create and mount new page controller
      const pageController = new PageControllerClass();
      this.currentPageController = pageController;

      // Mount page controller with query string
      const fullQuery = query || window.location.search;
      await pageController.mount(pageContainer, params, fullQuery);

      // If it's OccasionsPage and category changed, update it
      if (pageController instanceof window.OccasionsPage && fullQuery) {
        const category = pageController.getCategoryFromQuery(fullQuery);
        if (category !== pageController.category) {
          await pageController.updateCategory(category, fullQuery);
        }
      }

      // Load scripts after mount
      if (window.pageManager && pageData) {
        await window.pageManager.loadScripts(pageData.scripts);
      }

      // Cleanup duplicate sections/footers for non-home pages
      if (!(pageController instanceof window.HomePage)) {
        this.cleanupDuplicateContent();
      }

      // Trigger page load event
      window.dispatchEvent(new CustomEvent('pageLoad', {
        detail: { route, params, query: fullQuery, controller: pageController }
      }));
    }

    /**
     * Cleanup duplicate sections and footers
     * @private
     */
    cleanupDuplicateContent() {
      const headerContainer = document.querySelector('#header-container');
      const authContainer = document.querySelector('#auth-container');
      const transitionContainer = document.querySelector('#spa-transition-container');
      
      // Remove duplicate spa-page-content containers
      if (transitionContainer) {
        const pageContainers = transitionContainer.querySelectorAll('#spa-page-content');
        if (pageContainers.length > 1) {
          console.log('🧹 Removing duplicate spa-page-content containers');
          // Keep the first one, remove others
          for (let i = 1; i < pageContainers.length; i++) {
            pageContainers[i].remove();
          }
        }
      }
      
      // Get all sections and footers
      const allSections = Array.from(document.body.querySelectorAll('section'));
      const allFooters = Array.from(document.body.querySelectorAll('footer'));
      
      // Remove sections that are direct children of body (outside SPA containers)
      allSections.forEach(section => {
        if (section.parentElement === document.body && 
            section !== headerContainer && 
            section !== authContainer &&
            !section.closest('#spa-transition-container')) {
          console.log('🧹 Removing duplicate section:', section.className || section.id);
          section.remove();
        }
      });
      
      // Remove footers that are direct children of body (outside SPA containers)
      // But keep footer inside transition container
      allFooters.forEach(footer => {
        if (footer.parentElement === document.body && 
            !footer.closest('#spa-transition-container')) {
          console.log('🧹 Removing duplicate footer');
          footer.remove();
        }
      });
    }

    /**
     * Render page content
     * @private
     */
    async renderPage(pageData, transitionType = 'fade') {
      // Ensure header is loaded before rendering page content
      const headerContainer = document.querySelector('#header-container');
      if (headerContainer && !headerContainer.dataset.loaded) {
        console.log('⏳ Waiting for header to load before rendering page...');
        // Try to load header if PageLoader is available
        if (window.pageLoader && typeof window.pageLoader.loadHeader === 'function') {
          await window.pageLoader.loadHeader();
        }
        // Wait a bit more for header to render
        let attempts = 0;
        while (attempts < 30 && !headerContainer.dataset.loaded) {
          await new Promise(resolve => setTimeout(resolve, 100));
          attempts++;
        }
      }

      // Get or create transition container
      let transitionContainer = document.querySelector('#spa-transition-container');
      if (!transitionContainer) {
        transitionContainer = document.createElement('div');
        transitionContainer.id = 'spa-transition-container';
        transitionContainer.style.cssText = 'position: relative; width: 100%; min-height: 100vh;';
        // Insert after header/auth containers (NEVER replace them)
        const headerContainer = document.querySelector('#header-container');
        const authContainer = document.querySelector('#auth-container');
        if (headerContainer) {
          // Insert after header or auth container
          const insertAfter = authContainer || headerContainer;
          if (insertAfter.nextSibling) {
            insertAfter.parentNode.insertBefore(transitionContainer, insertAfter.nextSibling);
          } else {
            insertAfter.parentNode.appendChild(transitionContainer);
          }
        } else {
          document.body.appendChild(transitionContainer);
        }
      }

      // Remove any existing duplicate containers first
      const existingContainers = transitionContainer.querySelectorAll('#spa-page-content');
      if (existingContainers.length > 1) {
        console.log('🧹 Removing duplicate spa-page-content containers in renderPage');
        // Keep the first one, remove others
        for (let i = 1; i < existingContainers.length; i++) {
          existingContainers[i].remove();
        }
      }
      
      // Get current page element
      let currentPage = transitionContainer.querySelector('#spa-page-content');
      
      // Create new page element
      const newPage = document.createElement('div');
      newPage.id = 'spa-page-content';
      newPage.style.cssText = 'display: block;';
      
      // Parse content to extract sections and footer (excluding header/auth containers)
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = pageData.content;
      
      // Extract sections and footer
      const sections = Array.from(tempDiv.querySelectorAll('section'));
      const footer = tempDiv.querySelector('footer');
      
      // Build content (only sections and footer, no redundant wrappers)
      const mainContent = sections.map(s => s.outerHTML).join('');
      const footerHTML = footer ? footer.outerHTML : '';
      
      newPage.innerHTML = mainContent + footerHTML;

      // Update title
      document.title = pageData.title;

      // Update meta tags
      if (window.pageManager) {
        window.pageManager.updateMetaTags(pageData.metaTags);
      }

      // Load styles
      if (window.pageManager) {
        window.pageManager.loadStyles(pageData.styles);
      }

      // Perform transition
      if (window.transitionManager) {
        await window.transitionManager.transition(
          currentPage,
          newPage,
          transitionType,
          300
        );
      } else {
        // No transition manager, just replace
        if (currentPage) {
          currentPage.replaceWith(newPage);
        } else {
          transitionContainer.appendChild(newPage);
        }
      }

      // Load scripts after transition (including inline scripts)
      if (window.pageManager && pageData.scripts) {
        await window.pageManager.loadScripts(pageData.scripts);
        // Give inline scripts a moment to execute
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      // NOW remove any existing sections/footers outside SPA containers (after scripts executed)
      // BUT skip cleanup for HomePage since it preserves existing content
      const isHomePage = this.currentRoute?.route?.name === 'home';
      
      if (!isHomePage) {
        const headerContainer = document.querySelector('#header-container');
        const authContainer = document.querySelector('#auth-container');
        const allSections = Array.from(document.body.querySelectorAll('section'));
        const allFooters = Array.from(document.body.querySelectorAll('footer'));
        
        // Remove sections/footers that are direct children of body (outside SPA containers)
        allSections.forEach(section => {
          if (section.parentElement === document.body && 
              section !== headerContainer && 
              section !== authContainer &&
              !section.closest('#spa-transition-container')) {
            console.log('🧹 Removing duplicate section:', section.className || section.id);
            section.remove();
          }
        });
        
        allFooters.forEach(footer => {
          if (footer.parentElement === document.body && 
              !footer.closest('#spa-transition-container')) {
            console.log('🧹 Removing duplicate footer');
            footer.remove();
          }
        });
      } else {
        console.log('🏠 Skipping cleanup for HomePage (preserves existing sections)');
      }

      // Trigger page load event
      window.dispatchEvent(new CustomEvent('pageLoad', {
        detail: { pageData, route: this.currentRoute }
      }));

      // Reinitialize PageLoader for new content
      if (window.pageLoader) {
        window.pageLoader.loadComponents();
      }
    }

    /**
     * Handle link clicks
     * @private
     */
    handleLinkClick(e) {
      const link = e.target.closest('a[href]');
      if (!link) return;

      const href = link.getAttribute('href');
      
      // Skip external links, anchors, and special links
      if (href.startsWith('http') || 
          href.startsWith('mailto:') || 
          href.startsWith('tel:') ||
          href.startsWith('#') ||
          link.hasAttribute('data-external') ||
          link.hasAttribute('download')) {
        return;
      }

      // Skip dropdown toggles
      if (href === '#' || href === 'javascript:void(0)') {
        return;
      }

      // Check if it's a route we handle
      const url = new URL(href, window.location.origin);
      const pathname = url.pathname;
      
      // Check if route exists or is an HTML page
      const match = this.matchRoute(pathname);
      if (match || pathname.endsWith('.html') || pathname === '/') {
        e.preventDefault();
        e.stopPropagation();
        this.navigate(url.pathname + url.search, true);
      }
    }

    /**
     * Handle browser back/forward
     * @private
     */
    handlePopState(e) {
      if (e.state && e.state.path) {
        this.navigate(e.state.path, false);
      } else {
        this.navigate(window.location.pathname + window.location.search, false);
      }
    }

    /**
     * Check authentication
     * @private
     */
    checkAuth() {
      if (window.stateManager) {
        const user = window.stateManager.getState('user');
        return user !== null && user !== undefined;
      }
      
      // Fallback to Storage
      if (typeof Storage !== 'undefined') {
        return Storage.get('isLoggedIn') === true;
      }
      
      return false;
    }

    /**
     * Check admin status
     * @private
     */
    checkAdmin() {
      if (window.stateManager) {
        const user = window.stateManager.getState('user');
        return user && user.role === 'admin';
      }
      
      // Fallback to Storage
      if (typeof Storage !== 'undefined') {
        return Storage.get('userRole') === 'admin';
      }
      
      return false;
    }

    /**
     * Redirect to login
     * @private
     */
    async redirectToLogin(returnPath) {
      console.log('🔒 redirectToLogin called, opening login modal');
      
      // Store return path for after login
      if (returnPath && returnPath !== '/login.html' && returnPath !== '/') {
        sessionStorage.setItem('returnPath', returnPath);
        console.log('📝 Stored return path:', returnPath);
      }

      // Ensure modal is loaded first
      await this.ensureModalLoaded();

      // Try to open modal
      const openModal = () => {
        // Try window.modalComponent first (preferred)
        if (window.modalComponent && window.modalComponent.initialized && typeof window.modalComponent.open === 'function') {
          console.log('🔓 Opening login modal via modalComponent');
          window.modalComponent.open('login');
          return true;
        }
        
        // Try direct DOM manipulation
        const loginModal = document.getElementById('loginModal');
        if (loginModal) {
          console.log('🔓 Opening login modal via DOM');
          loginModal.classList.add('show');
          loginModal.style.display = 'flex';
          // Focus first input
          const firstInput = loginModal.querySelector('input');
          if (firstInput) {
            setTimeout(() => firstInput.focus(), 100);
          }
          return true;
        }
        
        return false;
      };

      // Try immediately
      if (openModal()) {
        return; // Success, modal opened
      }

      // Wait a bit and try again
      setTimeout(() => {
        if (openModal()) {
          return; // Success
        }
        
        // Last resort: create modal if it doesn't exist
        console.warn('⚠️ Modal not available, creating fallback');
        this.createLoginModalFallback();
        
        // Try one more time after creating modal
        setTimeout(() => {
          if (!openModal()) {
            console.error('❌ Failed to open login modal after multiple attempts');
          }
        }, 200);
      }, 300);
    }

    /**
     * Ensure modal is loaded
     * @private
     */
    async ensureModalLoaded() {
      const authContainer = document.getElementById('auth-container');
      if (!authContainer) {
        console.warn('⚠️ auth-container not found');
        return;
      }

      // If modal already loaded, return
      if (authContainer.dataset.loaded === 'true') {
        return;
      }

      // Try to load modal via PageLoader
      if (window.pageLoader && typeof window.pageLoader.loadModal === 'function') {
        try {
          await window.pageLoader.loadModal();
        } catch (error) {
          console.error('❌ Error loading modal:', error);
        }
      }

      // Try to load modal via ComponentLoader
      if (window.componentLoader && typeof window.componentLoader.loadComponents === 'function') {
        try {
          await window.componentLoader.loadComponents();
          // Wait a bit for components to initialize
          await new Promise(resolve => setTimeout(resolve, 200));
        } catch (error) {
          console.error('❌ Error loading components:', error);
        }
      }

      // Wait for modal component to be available
      let attempts = 0;
      while (attempts < 20 && !window.modalComponent && !document.getElementById('loginModal')) {
        await new Promise(resolve => setTimeout(resolve, 100));
        attempts++;
      }
    }

    /**
     * Create login modal fallback
     * @private
     */
    createLoginModalFallback() {
      let authContainer = document.getElementById('auth-container');
      if (!authContainer) {
        authContainer = document.createElement('div');
        authContainer.id = 'auth-container';
        document.body.appendChild(authContainer);
      }

      if (!authContainer.querySelector('#loginModal')) {
        // Use the same HTML structure as Modal component
        const modalHTML = `
          <div id="loginModal" class="modal">
            <div class="modal-content">
              <span class="close-btn close-login">&times;</span>
              <h2 class="login-title">Log In</h2>
              <label>Email</label>
              <input type="email" id="loginEmail" placeholder="email@gmail.com">
              <label>Password</label>
              <input type="password" id="loginPassword" placeholder="Masukkan Password">
              <button class="login-btn" id="loginBtn">LOG IN</button>
              <div class="login-footer">
                <a href="#" class="forgot">Lupa Sandi?</a>
                <p>Belum Memiliki Akun? <a href="#" class="signup-link">Sign Up Di Sini</a></p>
              </div>
            </div>
          </div>
        `;
        authContainer.innerHTML = modalHTML;
        
        // Initialize basic modal functionality
        const loginModal = authContainer.querySelector('#loginModal');
        const closeBtn = authContainer.querySelector('.close-login');
        
        if (closeBtn) {
          closeBtn.addEventListener('click', () => {
            if (loginModal) {
              loginModal.classList.remove('show');
              loginModal.style.display = 'none';
            }
          });
        }
        
        // Close on outside click
        if (loginModal) {
          loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) {
              loginModal.classList.remove('show');
              loginModal.style.display = 'none';
            }
          });
        }
        
        console.log('✅ Login modal fallback created');
      }
      
      // Show the modal
      const loginModal = authContainer.querySelector('#loginModal');
      if (loginModal) {
        loginModal.classList.add('show');
        loginModal.style.display = 'flex';
        // Focus first input
        const firstInput = loginModal.querySelector('input');
        if (firstInput) {
          setTimeout(() => firstInput.focus(), 100);
        }
      }
    }

    /**
     * Show error message
     * @private
     */
    showError(message) {
      console.error('❌ Router Error:', message);
      // Use toast notification if available
      if (window.toast && typeof window.toast.error === 'function') {
        window.toast.error(message);
      } else if (window.transitionManager && typeof window.transitionManager.showError === 'function') {
        window.transitionManager.showError(message);
      } else {
        console.warn('⚠️', message);
      }
    }

    /**
     * Add before each hook
     */
    beforeEach(hook) {
      this.beforeEachHooks.push(hook);
    }

    /**
     * Add after each hook
     */
    afterEach(hook) {
      this.afterEachHooks.push(hook);
    }

    /**
     * Public API
     */
    go(path) {
      this.navigate(path, true);
    }

    back() {
      window.history.back();
    }

    forward() {
      window.history.forward();
    }

    getCurrentRoute() {
      return this.currentRoute;
    }
  }

  // Initialize singleton
  if (typeof window.Router === 'undefined') {
    window.Router = Router;
  }
})();

