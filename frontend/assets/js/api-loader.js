/**
 * API Loader - Loads all API integration scripts in correct order
 * Include this script before your page-specific scripts
 * 
 * NOTE: This file is deprecated - use ScriptLoader instead
 * This file is kept for backward compatibility but should not be used
 */

// Load order: utils -> config -> env-loader -> api client -> services
(function() {
  'use strict';
  
  // Prevent multiple executions
  if (window.__API_LOADER_EXECUTED__) {
    console.warn('⚠️ api-loader.js already executed, skipping...');
    return;
  }
  window.__API_LOADER_EXECUTED__ = true;
  
  const scripts = [
    'assets/js/utils/storage.js',
    'assets/js/env-loader.js',
    'assets/js/config.js',
    'assets/js/api/client.js',
    'assets/js/utils/errorHandler.js',
    'assets/js/services/authService.js',
    'assets/js/services/productService.js',
    'assets/js/services/cartService.js',
    'assets/js/services/orderService.js',
    'assets/js/services/categoryService.js',
    'assets/js/services/paymentService.js',
    'assets/js/services/adminService.js'
  ];

  const loadedScripts = new Set();

  function loadScript(src) {
    // Check if already loaded
    if (loadedScripts.has(src)) {
      console.log(`⏭️  api-loader: Script already loaded: ${src}`);
      return Promise.resolve();
    }

    // Check if script already exists in DOM
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      console.log(`⏭️  api-loader: Script already in DOM: ${src}`);
      loadedScripts.add(src);
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      loadedScripts.add(src);
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => {
        loadedScripts.delete(src);
        reject(new Error(`Failed to load script: ${src}`));
      };
      document.head.appendChild(script);
    });
  }

  async function loadAllScripts() {
    try {
      for (const src of scripts) {
        await loadScript(src);
      }
      console.log('✅ All API integration scripts loaded');
      
      // Trigger custom event when all scripts are loaded
      window.dispatchEvent(new CustomEvent('apiReady'));
    } catch (error) {
      console.error('❌ Error loading API scripts:', error);
    }
  }

  // Start loading when DOM is ready (only once)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadAllScripts, { once: true });
  } else {
    loadAllScripts();
  }
})();

