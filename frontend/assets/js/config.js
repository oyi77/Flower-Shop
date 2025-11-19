// API Configuration
// Loads from environment variables via env-loader.js
// Supports .env file (local) and Railway environment variables (production)

// Prevent redeclaration if already loaded
if (typeof getApiUrl === 'undefined') {
  var getApiUrl = () => {
  // Priority order:
  // 1. window.API_URL (set by env-loader.js from .env or Railway)
  // 2. window.API_CONFIG.BASE_URL (set by env-loader.js)
  // 3. Auto-detect based on hostname
  // 4. Default fallback
  
  if (typeof window !== 'undefined') {
    if (window.API_URL) {
      return window.API_URL;
    }
    
    if (window.API_CONFIG && window.API_CONFIG.BASE_URL) {
      return window.API_CONFIG.BASE_URL;
    }
    
    // Auto-detect for local development
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://localhost:3001/api';
    }
  }
  
  // Production fallback (should not be reached if env-loader works)
  return 'https://backend-api-production-deec.up.railway.app/api';
};

  var getApiTimeout = () => {
    if (typeof window !== 'undefined') {
      if (window.API_TIMEOUT) {
        return parseInt(window.API_TIMEOUT);
      }
      if (window.API_CONFIG && window.API_CONFIG.TIMEOUT) {
        return parseInt(window.API_CONFIG.TIMEOUT);
      }
    }
    return 10000; // Default timeout
  };
}

// Prevent redeclaration if already loaded
if (typeof API_CONFIG === 'undefined') {
  var API_CONFIG = {
    BASE_URL: getApiUrl(),
    TIMEOUT: getApiTimeout()
  };
}

