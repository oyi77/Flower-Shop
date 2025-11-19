// Base API Client - SOLID: Single Responsibility Principle
// KISS: Simple fetch wrapper with error handling

// Prevent redeclaration if already loaded
if (typeof ApiClient === 'undefined') {
  class ApiError extends Error {
    constructor(message, status = 0, data = {}) {
      super(message);
      this.name = 'ApiError';
      this.status = status;
      this.data = data;
    }
  }

  class ApiClient {
    constructor(baseURL, timeout = 10000) {
      this.baseURL = baseURL;
      this.timeout = timeout;
    }

    async request(endpoint, options = {}) {
      const url = `${this.baseURL}${endpoint}`;
      console.log('🌐 ApiClient.request() - Full URL:', url);
      const token = Storage.get('token');

      const defaultHeaders = {
        'Content-Type': 'application/json',
      };

      if (token) {
        defaultHeaders['Authorization'] = `Bearer ${token}`;
      }

      const config = {
        ...options,
        headers: {
          ...defaultHeaders,
          ...options.headers,
        },
      };

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        const response = await fetch(url, {
          ...config,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        let data;
        try {
          const text = await response.text();
          data = text ? JSON.parse(text) : {};
        } catch (e) {
          data = {};
        }

        if (!response.ok) {
          throw new ApiError(
            data.message || data.error || `HTTP ${response.status}: ${response.statusText}`,
            response.status,
            data
          );
        }

        // Return the full response object (includes status and data)
        return data;
      } catch (error) {
        if (error.name === 'AbortError') {
          throw new ApiError('Request timeout', 408);
        }
        if (error instanceof ApiError) {
          throw error;
        }
        throw new ApiError(error.message || 'Network error', 0);
      }
    }

    get(endpoint, options = {}) {
      return this.request(endpoint, { ...options, method: 'GET' });
    }

    post(endpoint, data, options = {}) {
      return this.request(endpoint, {
        ...options,
        method: 'POST',
        body: JSON.stringify(data),
      });
    }

    put(endpoint, data, options = {}) {
      return this.request(endpoint, {
        ...options,
        method: 'PUT',
        body: JSON.stringify(data),
      });
    }

    delete(endpoint, options = {}) {
      return this.request(endpoint, { ...options, method: 'DELETE' });
    }
  }

  // Make ApiClient and ApiError globally available IMMEDIATELY
  window.ApiClient = ApiClient;
  window.ApiError = ApiError;
  
  // Also assign to global scope for compatibility
  if (typeof globalThis !== 'undefined') {
    globalThis.ApiClient = ApiClient;
    globalThis.ApiError = ApiError;
  }
  
  // Singleton instance - Initialize with fallback
  // Make it globally accessible
  var apiClient;
  (function() {
    // Wait a bit for API_CONFIG to be available if needed
    function initApiClient() {
      // Ensure ApiClient is available - use window.ApiClient explicitly
      const ApiClientClass = window.ApiClient || ApiClient;
      
      if (typeof ApiClientClass === 'undefined') {
        console.warn('⚠️ ApiClient not defined yet, retrying...');
        setTimeout(initApiClient, 50);
        return;
      }

      const baseURL = (typeof API_CONFIG !== 'undefined' && API_CONFIG.BASE_URL) 
        ? API_CONFIG.BASE_URL 
        : (typeof window !== 'undefined' && window.API_URL) 
          ? window.API_URL 
          : 'http://localhost:3001/api';
      
      const timeout = (typeof API_CONFIG !== 'undefined' && API_CONFIG.TIMEOUT) 
        ? API_CONFIG.TIMEOUT 
        : 10000;
      
      if (!apiClient) {
        apiClient = new ApiClientClass(baseURL, timeout);
        window.apiClient = apiClient; // Make globally accessible
        console.log('✅ API Client initialized with URL:', baseURL);
      }
    }
    
    // Try to initialize immediately (ApiClient should be available now)
    initApiClient();
    
    // If API_CONFIG not available yet, wait a bit
    if (typeof API_CONFIG === 'undefined') {
      setTimeout(initApiClient, 50);
    }
  })();
} else {
  // ApiClient already exists, just initialize the instance
  var apiClient;
  (function() {
    function initApiClient() {
      if (typeof ApiClient === 'undefined') {
        console.warn('⚠️ ApiClient not available');
        return;
      }

      const baseURL = (typeof API_CONFIG !== 'undefined' && API_CONFIG.BASE_URL) 
        ? API_CONFIG.BASE_URL 
        : (typeof window !== 'undefined' && window.API_URL) 
          ? window.API_URL 
          : 'http://localhost:3001/api';
      
      const timeout = (typeof API_CONFIG !== 'undefined' && API_CONFIG.TIMEOUT) 
        ? API_CONFIG.TIMEOUT 
        : 10000;
      
      if (!apiClient) {
        apiClient = new ApiClient(baseURL, timeout);
        window.apiClient = apiClient;
        console.log('✅ API Client initialized with URL:', baseURL);
      }
    }
    
    initApiClient();
    
    if (typeof API_CONFIG === 'undefined') {
      setTimeout(initApiClient, 50);
    }
  })();
}

