/**
 * SPA Optimizer - Performance optimizations for SPA
 * SOLID: Single Responsibility - performance optimization only
 */

(function() {
  'use strict';

  class SPAOptimizer {
    constructor() {
      this.prefetchCache = new Set();
      this.init();
    }

    init() {
      // Prefetch likely next pages
      this.setupPrefetching();
      
      // Optimize images
      this.optimizeImages();
      
      // Setup intersection observer for lazy loading
      this.setupLazyLoading();
    }

    /**
     * Setup prefetching for likely next pages
     */
    setupPrefetching() {
      // Prefetch on link hover
      document.addEventListener('mouseover', (e) => {
        const link = e.target.closest('a[href]');
        if (!link) return;

        const href = link.getAttribute('href');
        if (!href || href.startsWith('http') || href.startsWith('#') || href.startsWith('mailto:')) {
          return;
        }

        // Normalize path
        const path = href.startsWith('/') ? href : '/' + href;
        
        // Prefetch if not already cached
        if (!this.prefetchCache.has(path) && window.pageManager && !window.pageManager.isCached(path)) {
          this.prefetchCache.add(path);
          this.prefetchPage(path);
        }
      }, { passive: true });
    }

    /**
     * Prefetch a page
     */
    async prefetchPage(path) {
      try {
        if (window.pageManager) {
          await window.pageManager.loadPage(path, true);
          console.log(`⚡ Prefetched: ${path}`);
        }
      } catch (error) {
        // Silently fail - prefetching is optional
        this.prefetchCache.delete(path);
      }
    }

    /**
     * Optimize images
     */
    optimizeImages() {
      // Add loading="lazy" to images that don't have it
      const images = document.querySelectorAll('img:not([loading])');
      images.forEach(img => {
        // Don't lazy load images in viewport
        const rect = img.getBoundingClientRect();
        if (rect.top < window.innerHeight) {
          return; // Already in viewport
        }
        img.loading = 'lazy';
      });
    }

    /**
     * Setup lazy loading with Intersection Observer
     */
    setupLazyLoading() {
      if (!('IntersectionObserver' in window)) {
        return; // Not supported
      }

      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
              img.src = img.dataset.src;
              img.removeAttribute('data-src');
              imageObserver.unobserve(img);
            }
          }
        });
      }, {
        rootMargin: '50px' // Start loading 50px before entering viewport
      });

      // Observe all images with data-src
      document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
      });
    }

    /**
     * Clear prefetch cache
     */
    clearPrefetchCache() {
      this.prefetchCache.clear();
    }
  }

  // Initialize optimizer
  if (typeof window.SPAOptimizer === 'undefined') {
    window.SPAOptimizer = SPAOptimizer;
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        window.spaOptimizer = new SPAOptimizer();
      });
    } else {
      window.spaOptimizer = new SPAOptimizer();
    }
  }
})();

