/**
 * Page Manager - Handles page loading, caching, and content management
 * SOLID: Single Responsibility - handles only page content management
 * DRY: Centralized page loading logic
 */

(function() {
  'use strict';

  class PageManager {
    constructor() {
      this.cache = new Map();
      this.maxCacheSize = 20; // Maximum cached pages
      this.currentPage = null;
      this.loadingPromises = new Map();
    }

    /**
     * Load page content
     * @param {string} path - Page path
     * @param {boolean} useCache - Whether to use cache
     * @returns {Promise<Object>} Page data
     */
    async loadPage(path, useCache = true) {
      // Normalize path
      const normalizedPath = this.normalizePath(path);

      // Check cache first
      if (useCache && this.cache.has(normalizedPath)) {
        const cached = this.cache.get(normalizedPath);
        console.log(`📦 Page cache hit: ${normalizedPath}`);
        return { ...cached, fromCache: true };
      }

      // Check if already loading
      if (this.loadingPromises.has(normalizedPath)) {
        console.log(`⏳ Page already loading: ${normalizedPath}`);
        return await this.loadingPromises.get(normalizedPath);
      }

      // Start loading
      const promise = this.fetchPage(normalizedPath);
      this.loadingPromises.set(normalizedPath, promise);

      try {
        const pageData = await promise;
        
        // Cache the page
        if (useCache) {
          this.cachePage(normalizedPath, pageData);
        }

        return pageData;
      } finally {
        this.loadingPromises.delete(normalizedPath);
      }
    }

    /**
     * Fetch page from server
     * @param {string} path - Page path
     * @returns {Promise<Object>} Page data
     */
    async fetchPage(path) {
      try {
        const response = await fetch(path);
        
        if (!response.ok) {
          throw new Error(`Failed to load ${path}: ${response.status} ${response.statusText}`);
        }

        const html = await response.text();
        return this.parseHTML(html, path);
      } catch (error) {
        console.error(`❌ Error loading page ${path}:`, error);
        throw error;
      }
    }

    /**
     * Parse HTML content
     * @param {string} html - HTML content
     * @param {string} path - Page path
     * @returns {Object} Parsed page data
     */
    parseHTML(html, path) {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');

      // Extract title
      const title = doc.querySelector('title')?.textContent || 'Fairy Garden';

      // Extract body content (excluding header/footer containers and SPA containers)
      const body = doc.body;
      const headerContainer = body.querySelector('#header-container');
      const authContainer = body.querySelector('#auth-container');
      const spaTransitionContainer = body.querySelector('#spa-transition-container');
      const spaPageContent = body.querySelector('#spa-page-content');
      
      // Clone body and remove shared components
      const bodyClone = body.cloneNode(true);
      if (headerContainer) {
        const cloneHeader = bodyClone.querySelector('#header-container');
        if (cloneHeader) cloneHeader.remove();
      }
      if (authContainer) {
        const cloneAuth = bodyClone.querySelector('#auth-container');
        if (cloneAuth) cloneAuth.remove();
      }
      if (spaTransitionContainer) {
        const cloneTransition = bodyClone.querySelector('#spa-transition-container');
        if (cloneTransition) cloneTransition.remove();
      }
      if (spaPageContent) {
        const clonePageContent = bodyClone.querySelector('#spa-page-content');
        if (clonePageContent) clonePageContent.remove();
      }

      const content = bodyClone.innerHTML;

      // Extract scripts (both external and inline)
      const externalScripts = Array.from(doc.querySelectorAll('script[src]')).map(script => ({
        src: script.getAttribute('src'),
        async: script.hasAttribute('async'),
        defer: script.hasAttribute('defer'),
        type: 'external'
      }));
      
      const inlineScripts = Array.from(doc.querySelectorAll('script:not([src])')).map(script => ({
        content: script.textContent,
        type: 'inline'
      }));
      
      const scripts = [...externalScripts, ...inlineScripts];

      // Extract stylesheets
      const styles = Array.from(doc.querySelectorAll('link[rel="stylesheet"]')).map(link => ({
        href: link.getAttribute('href'),
        media: link.getAttribute('media') || 'all'
      }));

      // Extract meta tags
      const metaTags = Array.from(doc.querySelectorAll('meta')).map(meta => ({
        name: meta.getAttribute('name') || meta.getAttribute('property'),
        content: meta.getAttribute('content')
      })).filter(m => m.name && m.content);

      return {
        path,
        title,
        content,
        scripts,
        styles,
        metaTags,
        timestamp: Date.now()
      };
    }

    /**
     * Cache page data
     * @param {string} path - Page path
     * @param {Object} pageData - Page data
     */
    cachePage(path, pageData) {
      // Remove oldest if cache is full
      if (this.cache.size >= this.maxCacheSize) {
        const firstKey = this.cache.keys().next().value;
        this.cache.delete(firstKey);
      }

      this.cache.set(path, pageData);
      console.log(`💾 Cached page: ${path}`);
    }

    /**
     * Normalize path
     * @param {string} path - Raw path
     * @returns {string} Normalized path
     */
    normalizePath(path) {
      // Remove query string for caching
      const [basePath] = path.split('?');
      
      // Ensure leading slash
      if (!basePath.startsWith('/')) {
        return '/' + basePath;
      }

      // Default to index.html for root
      if (basePath === '/' || basePath === '') {
        return '/index.html';
      }

      // Ensure .html extension for internal pages
      if (!basePath.includes('.') && !basePath.endsWith('/')) {
        return basePath + '.html';
      }

      return basePath;
    }

    /**
     * Clear page cache
     * @param {string} path - Specific path to clear, or clear all if not provided
     */
    clearCache(path = null) {
      if (path) {
        const normalized = this.normalizePath(path);
        this.cache.delete(normalized);
        console.log(`🗑️ Cleared cache for: ${normalized}`);
      } else {
        this.cache.clear();
        console.log('🗑️ Cleared all page cache');
      }
    }

    /**
     * Get cached page
     * @param {string} path - Page path
     * @returns {Object|null} Cached page data or null
     */
    getCached(path) {
      const normalized = this.normalizePath(path);
      return this.cache.get(normalized) || null;
    }

    /**
     * Check if page is cached
     * @param {string} path - Page path
     * @returns {boolean}
     */
    isCached(path) {
      return this.cache.has(this.normalizePath(path));
    }

    /**
     * Load page scripts (both external and inline)
     * @param {Array} scripts - Script definitions
     * @returns {Promise<void>}
     */
    async loadScripts(scripts) {
      if (!scripts || scripts.length === 0) return;
      
      const loadPromises = scripts.map(script => {
        return new Promise((resolve, reject) => {
          // Handle inline scripts
          if (script.type === 'inline' && script.content) {
            try {
              // Skip scripts that try to fetch header.html or modal-auth.html in SPA mode
              // These cause redirect loops and are handled by components instead
              const isSPAMode = localStorage.getItem('use_spa') !== 'false';
              if (isSPAMode && (
                script.content.includes('fetch("/header.html")') ||
                script.content.includes("fetch('/header.html')") ||
                script.content.includes('fetch("/modal-auth.html")') ||
                script.content.includes("fetch('/modal-auth.html')")
              )) {
                console.log('⏭️ Skipping inline script that fetches header/modal (handled by components)');
                resolve();
                return;
              }
              
              // Execute inline script
              const scriptEl = document.createElement('script');
              scriptEl.textContent = script.content;
              document.body.appendChild(scriptEl);
              // Remove after execution to keep DOM clean
              setTimeout(() => scriptEl.remove(), 100);
              console.log('✅ Executed inline script');
              resolve();
            } catch (error) {
              console.error('❌ Error executing inline script:', error);
              reject(error);
            }
            return;
          }
          
          // Handle external scripts
          if (!script.src) {
            resolve();
            return;
          }
          
          // Check if script already loaded
          const existing = document.querySelector(`script[src="${script.src}"]`);
          if (existing) {
            resolve();
            return;
          }

          const scriptEl = document.createElement('script');
          scriptEl.src = script.src;
          scriptEl.async = script.async !== false;
          scriptEl.defer = script.defer || false;
          
          scriptEl.onload = () => {
            console.log(`✅ Loaded script: ${script.src}`);
            resolve();
          };
          
          scriptEl.onerror = () => {
            console.error(`❌ Failed to load script: ${script.src}`);
            reject(new Error(`Failed to load script: ${script.src}`));
          };

          document.body.appendChild(scriptEl);
        });
      });

      await Promise.all(loadPromises);
    }

    /**
     * Load page styles
     * @param {Array} styles - Style definitions
     */
    loadStyles(styles) {
      styles.forEach(style => {
        // Check if style already loaded
        const existing = document.querySelector(`link[href="${style.href}"]`);
        if (existing) {
          return;
        }

        const linkEl = document.createElement('link');
        linkEl.rel = 'stylesheet';
        linkEl.href = style.href;
        linkEl.media = style.media || 'all';
        
        document.head.appendChild(linkEl);
        console.log(`✅ Loaded stylesheet: ${style.href}`);
      });
    }

    /**
     * Update meta tags
     * @param {Array} metaTags - Meta tag definitions
     */
    updateMetaTags(metaTags) {
      metaTags.forEach(meta => {
        let selector = `meta[name="${meta.name}"]`;
        if (meta.name.startsWith('og:') || meta.name.startsWith('twitter:')) {
          selector = `meta[property="${meta.name}"]`;
        }

        let metaEl = document.querySelector(selector);
        
        if (!metaEl) {
          metaEl = document.createElement('meta');
          if (meta.name.startsWith('og:') || meta.name.startsWith('twitter:')) {
            metaEl.setAttribute('property', meta.name);
          } else {
            metaEl.setAttribute('name', meta.name);
          }
          document.head.appendChild(metaEl);
        }

        metaEl.setAttribute('content', meta.content);
      });
    }

    /**
     * Set current page
     * @param {string} path - Page path
     */
    setCurrentPage(path) {
      this.currentPage = this.normalizePath(path);
    }

    /**
     * Get current page
     * @returns {string|null}
     */
    getCurrentPage() {
      return this.currentPage;
    }
  }

  // Initialize singleton
  if (typeof window.PageManager === 'undefined') {
    window.PageManager = PageManager;
    window.pageManager = new PageManager();
  }
})();

