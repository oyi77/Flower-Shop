/**
 * Environment Loader for Frontend
 * Loads environment variables from .env file or Railway environment variables
 * 
 * For local development: Reads from .env file via fetch
 * For Railway: Uses Railway environment variables (injected at build/deploy)
 */

(function() {
  'use strict';

  // Default values
  const DEFAULT_API_URL = 'http://localhost:3001/api';
  const DEFAULT_TIMEOUT = 10000;

  // Try to get from Railway environment variables first (for production)
  const getRailwayEnv = () => {
    // Railway injects env vars, check if available
    if (typeof window !== 'undefined' && window.RAILWAY_ENV) {
      return {
        API_URL: window.RAILWAY_ENV.VITE_API_URL || window.RAILWAY_ENV.API_URL,
        API_TIMEOUT: window.RAILWAY_ENV.VITE_API_TIMEOUT || window.RAILWAY_ENV.API_TIMEOUT
      };
    }
    return null;
  };

  // Try to get from meta tags (injected by build script)
  const getMetaEnv = () => {
    if (typeof document !== 'undefined') {
      const apiUrlMeta = document.querySelector('meta[name="api-url"]');
      const timeoutMeta = document.querySelector('meta[name="api-timeout"]');
      
      if (apiUrlMeta) {
        return {
          API_URL: apiUrlMeta.getAttribute('content'),
          API_TIMEOUT: timeoutMeta ? parseInt(timeoutMeta.getAttribute('content')) : DEFAULT_TIMEOUT
        };
      }
    }
    return null;
  };

  // Try to get from window.API_URL (legacy support)
  const getWindowEnv = () => {
    if (typeof window !== 'undefined' && window.API_URL) {
      return {
        API_URL: window.API_URL,
        API_TIMEOUT: window.API_TIMEOUT || DEFAULT_TIMEOUT
      };
    }
    return null;
  };

  // Auto-detect based on hostname
  const getAutoDetectedEnv = () => {
    if (typeof window !== 'undefined') {
      const hostname = window.location.hostname;
      
      // Local development
      if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return {
          API_URL: DEFAULT_API_URL,
          API_TIMEOUT: DEFAULT_TIMEOUT
        };
      }
      
      // Production - try to detect Railway domain pattern
      // You can customize this based on your Railway domain
      if (hostname.includes('railway.app') || hostname.includes('vercel.app')) {
        // Try to construct API URL from current domain
        const protocol = window.location.protocol;
        const apiHost = hostname.replace('frontend', 'backend').replace('www', 'api');
        return {
          API_URL: `${protocol}//${apiHost}/api`,
          API_TIMEOUT: DEFAULT_TIMEOUT
        };
      }
    }
    return null;
  };

  // Load from env.json (generated from .env file)
  const loadEnvFromFile = async () => {
    try {
      const response = await fetch('/env.json', {
        cache: 'no-cache',
        headers: {
          'Accept': 'application/json'
        }
      });
      if (response.ok) {
        const env = await response.json();
        console.log('📄 Loaded env.json:', env);
        return {
          API_URL: env.VITE_API_URL || env.API_URL,
          API_TIMEOUT: env.VITE_API_TIMEOUT || env.API_TIMEOUT || DEFAULT_TIMEOUT
        };
      } else {
        console.debug('⚠️ env.json response not ok:', response.status, response.statusText);
      }
    } catch (error) {
      // env.json not found, that's okay
      console.debug('⚠️ env.json not found or error loading:', error.message);
    }
    return null;
  };

  // Initialize environment
  async function initEnv() {
    // Priority order:
    // 1. Railway environment variables
    // 2. Meta tags (from build script)
    // 3. Window variables (legacy)
    // 4. env.json file (local development)
    // 5. Auto-detection
    // 6. Defaults

    let env = getRailwayEnv() || 
              getMetaEnv() || 
              getWindowEnv() || 
              await loadEnvFromFile() || 
              getAutoDetectedEnv() || 
              { API_URL: DEFAULT_API_URL, API_TIMEOUT: DEFAULT_TIMEOUT };

    // Set global API configuration
    if (typeof window !== 'undefined') {
      window.API_URL = env.API_URL;
      window.API_TIMEOUT = env.API_TIMEOUT;
      
      // Also set for API_CONFIG compatibility
      if (typeof API_CONFIG === 'undefined') {
        window.API_CONFIG = {
          BASE_URL: env.API_URL,
          TIMEOUT: env.API_TIMEOUT
        };
      }
    }

    console.log('✅ Environment loaded:');
    console.log('   API_URL:', env.API_URL);
    console.log('   API_TIMEOUT:', env.API_TIMEOUT);

    return env;
  }

  // Prevent multiple executions
  if (window.__ENV_LOADER_EXECUTED__) {
    console.warn('⚠️ env-loader.js already executed, skipping...');
    return;
  }
  window.__ENV_LOADER_EXECUTED__ = true;

  // Initialize immediately (only once)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEnv, { once: true });
  } else {
    initEnv();
  }

  // Export for manual initialization if needed
  if (typeof window !== 'undefined') {
    window.loadEnv = initEnv;
  }
})();

