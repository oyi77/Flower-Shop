/**
 * Script Loader - Prevents duplicate script loading
 * Checks if scripts are already loaded before loading them again
 */

(function() {
  'use strict';

  // Prevent multiple initializations
  if (window.ScriptLoader && window.ScriptLoader._initialized) {
    console.warn('⚠️ ScriptLoader already initialized, skipping...');
    return;
  }

  // Global script tracking (shared across all instances)
  if (!window.__GLOBAL_LOADED_SCRIPTS__) {
    window.__GLOBAL_LOADED_SCRIPTS__ = new Set();
  }
  if (!window.__GLOBAL_LOADING_SCRIPTS__) {
    window.__GLOBAL_LOADING_SCRIPTS__ = new Set();
  }

  const loadedScripts = window.__GLOBAL_LOADED_SCRIPTS__;
  const loadingScripts = window.__GLOBAL_LOADING_SCRIPTS__;

  /**
   * Load a script only if it hasn't been loaded yet
   */
  function loadScript(src) {
    // Check if already loaded
    if (loadedScripts.has(src)) {
      console.log(`⏭️  Script already loaded: ${src}`);
      return Promise.resolve();
    }

    // Check if currently loading
    if (loadingScripts.has(src)) {
      console.log(`⏳ Script already loading: ${src}`);
      return new Promise((resolve) => {
        let attempts = 0;
        const maxAttempts = 200; // 10 seconds max wait (200 * 50ms)
        const checkInterval = setInterval(() => {
          attempts++;
          if (loadedScripts.has(src) || attempts >= maxAttempts) {
            clearInterval(checkInterval);
            if (attempts >= maxAttempts) {
              console.warn(`⚠️ Timeout waiting for script to load: ${src}`);
            }
            resolve();
          }
        }, 50);
      });
    }

    // Mark as loading
    loadingScripts.add(src);

    return new Promise((resolve, reject) => {
      // Check if script tag already exists in DOM
      const existingScript = document.querySelector(`script[src="${src}"]`);
      if (existingScript) {
        console.log(`✅ Script already in DOM: ${src}`);
        loadedScripts.add(src);
        loadingScripts.delete(src);
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = src;
      script.async = false; // Load in order
      
      script.onload = () => {
        console.log(`✅ Loaded: ${src}`);
        loadedScripts.add(src);
        loadingScripts.delete(src);
        resolve();
      };
      
      script.onerror = () => {
        console.error(`❌ Failed to load: ${src}`);
        loadingScripts.delete(src);
        reject(new Error(`Failed to load script: ${src}`));
      };
      
      document.head.appendChild(script);
    });
  }

  /**
   * Load multiple scripts in order
   */
  async function loadScripts(scripts) {
    for (const src of scripts) {
      try {
        await loadScript(src);
      } catch (error) {
        console.error(`Error loading ${src}:`, error);
        // Continue loading other scripts even if one fails
      }
    }
  }

  // Make functions globally available
  window.ScriptLoader = {
    load: loadScript,
    loadAll: loadScripts,
    isLoaded: (src) => loadedScripts.has(src),
    _initialized: true
  };

  console.log('✅ ScriptLoader initialized');
})();

