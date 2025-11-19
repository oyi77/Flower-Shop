/**
 * Navigation Router - Best Practice JavaScript
 * Handles page navigation, routing, and URL management
 * SOLID: Single Responsibility - handles only navigation
 * DRY: Centralized navigation logic
 */

(function() {
  'use strict';

  class Navigation {
    constructor() {
      this.routes = new Map();
      this.currentRoute = null;
      this.history = [];
      this.init();
    }

    init() {
      // Register routes
      this.registerRoutes();
      
      // Handle browser navigation (back/forward)
      window.addEventListener('popstate', (e) => {
        this.handlePopState(e);
      });

      // Intercept link clicks
      document.addEventListener('click', (e) => {
        this.handleLinkClick(e);
      });

      // Handle initial route
      this.navigate(window.location.pathname + window.location.search, false);
    }

    registerRoutes() {
      // Define all routes
      const routes = [
        { path: '/', file: 'index.html' },
        { path: '/index.html', file: 'index.html' },
        { path: '/occasions.html', file: 'occasions.html' },
        { path: '/about.html', file: 'about.html' },
        { path: '/cart.html', file: 'cart.html' },
        { path: '/product-detail.html', file: 'product-detail.html' },
        { path: '/profile.html', file: 'profile.html' },
        { path: '/checkout.html', file: 'checkout.html' },
        { path: '/search.html', file: 'search.html' },
        { path: '/viewall.html', file: 'viewall.html' },
        { path: '/admin.html', file: 'admin.html' },
        { path: '/admin-order.html', file: 'admin-order.html' },
        { path: '/login.html', file: 'login.html' },
        { path: '/signup.html', file: 'signup.html' },
        { path: '/ubahsandi.html', file: 'ubahsandi.html' }
      ];

      routes.forEach(route => {
        this.routes.set(route.path, route);
      });
    }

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
      
      if (this.routes.has(pathname) || pathname.endsWith('.html')) {
        e.preventDefault();
        this.navigate(url.pathname + url.search, true);
      }
    }

    navigate(path, pushState = true) {
      // Normalize path
      if (!path.startsWith('/')) {
        path = '/' + path;
      }

      // Extract pathname and query
      const url = new URL(path, window.location.origin);
      const pathname = url.pathname;
      const query = url.search;

      // Find route
      const route = this.routes.get(pathname) || 
                   this.routes.get(pathname.replace(/\.html$/, '')) ||
                   { file: pathname.split('/').pop() || 'index.html' };

      // Update current route
      this.currentRoute = { pathname, query, route };

      // Push to history if needed
      if (pushState) {
        window.history.pushState({ path: pathname + query }, '', pathname + query);
      }

      // Load page
      this.loadPage(route.file, query);
    }

    loadPage(file, query = '') {
      // Show loading indicator
      this.showLoading();

      // Load HTML file
      fetch(file)
        .then(res => {
          if (!res.ok) {
            throw new Error(`Failed to load ${file}: ${res.status}`);
          }
          return res.text();
        })
        .then(html => {
          // Parse HTML
          const parser = new DOMParser();
          const doc = parser.parseFromString(html, 'text/html');

          // Extract body content
          const bodyContent = doc.body.innerHTML;
          const title = doc.querySelector('title')?.textContent || 'Fairy Garden';

          // Update page
          document.body.innerHTML = bodyContent;
          document.title = title;

          // Update URL without reload
          if (query) {
            window.history.replaceState({ path: window.location.pathname + query }, '', 
              window.location.pathname + query);
          }

          // Load scripts and styles
          this.loadPageAssets(doc);

          // Hide loading
          this.hideLoading();

          // Trigger page load event
          this.triggerPageLoad(file, query);

          // Reinitialize navigation for new content
          setTimeout(() => {
            this.init();
          }, 100);
        })
        .catch(error => {
          console.error('Navigation error:', error);
          this.hideLoading();
          
          // Fallback to full page reload
          window.location.href = file + query;
        });
    }

    loadPageAssets(doc) {
      // Load stylesheets
      const styles = doc.querySelectorAll('link[rel="stylesheet"]');
      styles.forEach(link => {
        const href = link.getAttribute('href');
        if (!document.querySelector(`link[href="${href}"]`)) {
          const newLink = document.createElement('link');
          newLink.rel = 'stylesheet';
          newLink.href = href;
          document.head.appendChild(newLink);
        }
      });

      // Load scripts
      const scripts = doc.querySelectorAll('script[src]');
      scripts.forEach(script => {
        const src = script.getAttribute('src');
        if (!document.querySelector(`script[src="${src}"]`)) {
          const newScript = document.createElement('script');
          newScript.src = src;
          newScript.async = false;
          document.body.appendChild(newScript);
        }
      });
    }

    triggerPageLoad(file, query) {
      // Dispatch custom event
      const event = new CustomEvent('pageLoad', {
        detail: { file, query }
      });
      window.dispatchEvent(event);

      // Trigger DOMContentLoaded for page-specific scripts
      const domReadyEvent = new Event('DOMContentLoaded');
      document.dispatchEvent(domReadyEvent);
    }

    handlePopState(e) {
      if (e.state && e.state.path) {
        this.navigate(e.state.path, false);
      } else {
        this.navigate(window.location.pathname + window.location.search, false);
      }
    }

    showLoading() {
      // Create loading overlay if it doesn't exist
      if (!document.getElementById('nav-loading')) {
        const loading = document.createElement('div');
        loading.id = 'nav-loading';
        loading.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(255, 255, 255, 0.8);
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.2s;
        `;
        loading.innerHTML = '<div style="font-size: 24px;">Loading...</div>';
        document.body.appendChild(loading);
      }
      
      const loading = document.getElementById('nav-loading');
      loading.style.display = 'flex';
      setTimeout(() => {
        loading.style.opacity = '1';
      }, 10);
    }

    hideLoading() {
      const loading = document.getElementById('nav-loading');
      if (loading) {
        loading.style.opacity = '0';
        setTimeout(() => {
          loading.style.display = 'none';
        }, 200);
      }
    }

    // Public API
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

  // Initialize navigation
  if (typeof window.Navigation === 'undefined') {
    window.Navigation = Navigation;
    
    // Create singleton instance
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        window.navigation = new Navigation();
      });
    } else {
      window.navigation = new Navigation();
    }
  }
})();

