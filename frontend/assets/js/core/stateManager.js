/**
 * State Manager - Global Application State Management
 * SOLID: Single Responsibility - handles only state management
 * DRY: Centralized state logic
 */

(function() {
  'use strict';

  class StateManager {
    constructor() {
      this.state = {
        user: null,
        cart: [],
        products: [],
        categories: [],
        orders: [],
        isLoading: false,
        error: null,
        ui: {
          modal: null,
          sidebar: false,
          notifications: []
        }
      };
      this.listeners = new Map();
      this.loadFromStorage();
    }

    /**
     * Get state value
     * @param {string} key - State key (supports dot notation)
     * @returns {any}
     */
    getState(key) {
      if (!key) return this.state;
      
      const keys = key.split('.');
      let value = this.state;
      
      for (const k of keys) {
        if (value === null || value === undefined) return undefined;
        value = value[k];
      }
      
      return value;
    }

    /**
     * Set state value
     * @param {string} key - State key (supports dot notation)
     * @param {any} value - New value
     * @param {boolean} persist - Whether to persist to localStorage
     */
    setState(key, value, persist = true) {
      const keys = key.split('.');
      const lastKey = keys.pop();
      let target = this.state;

      // Navigate to nested object
      for (const k of keys) {
        if (!target[k] || typeof target[k] !== 'object') {
          target[k] = {};
        }
        target = target[k];
      }

      // Set value
      const oldValue = target[lastKey];
      target[lastKey] = value;

      // Notify listeners
      this.notify(key, value, oldValue);

      // Persist to storage
      if (persist) {
        this.persist();
      }
    }

    /**
     * Update state (merge for objects/arrays)
     * @param {string} key - State key
     * @param {any} updates - Updates to merge
     */
    updateState(key, updates) {
      const current = this.getState(key);
      
      if (Array.isArray(current)) {
        this.setState(key, [...current, ...(Array.isArray(updates) ? updates : [updates])]);
      } else if (typeof current === 'object' && current !== null) {
        this.setState(key, { ...current, ...updates });
      } else {
        this.setState(key, updates);
      }
    }

    /**
     * Subscribe to state changes
     * @param {string} key - State key to watch
     * @param {Function} callback - Callback function
     * @returns {Function} Unsubscribe function
     */
    subscribe(key, callback) {
      if (!this.listeners.has(key)) {
        this.listeners.set(key, []);
      }
      
      this.listeners.get(key).push(callback);

      // Return unsubscribe function
      return () => {
        const callbacks = this.listeners.get(key);
        const index = callbacks.indexOf(callback);
        if (index > -1) {
          callbacks.splice(index, 1);
        }
      };
    }

    /**
     * Notify listeners of state change
     * @param {string} key - Changed key
     * @param {any} newValue - New value
     * @param {any} oldValue - Old value
     */
    notify(key, newValue, oldValue) {
      // Notify exact key listeners
      if (this.listeners.has(key)) {
        this.listeners.get(key).forEach(callback => {
          try {
            callback(newValue, oldValue, key);
          } catch (error) {
            console.error(`Error in state listener for ${key}:`, error);
          }
        });
      }

      // Notify parent key listeners (e.g., 'user.name' notifies 'user')
      const parentKey = key.includes('.') ? key.split('.').slice(0, -1).join('.') : null;
      if (parentKey && this.listeners.has(parentKey)) {
        this.listeners.get(parentKey).forEach(callback => {
          try {
            callback(this.getState(parentKey), null, parentKey);
          } catch (error) {
            console.error(`Error in state listener for ${parentKey}:`, error);
          }
        });
      }

      // Notify global listeners
      if (this.listeners.has('*')) {
        this.listeners.get('*').forEach(callback => {
          try {
            callback(newValue, oldValue, key);
          } catch (error) {
            console.error('Error in global state listener:', error);
          }
        });
      }
    }

    /**
     * Persist state to localStorage
     */
    persist() {
      try {
        const persistableState = {
          user: this.state.user,
          cart: this.state.cart,
          ui: {
            modal: this.state.ui.modal
          }
        };
        localStorage.setItem('app_state', JSON.stringify(persistableState));
      } catch (error) {
        console.warn('Failed to persist state:', error);
      }
    }

    /**
     * Load state from localStorage
     */
    loadFromStorage() {
      try {
        const stored = localStorage.getItem('app_state');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.user) this.state.user = parsed.user;
          if (parsed.cart) this.state.cart = parsed.cart;
          if (parsed.ui) this.state.ui = { ...this.state.ui, ...parsed.ui };
        }
      } catch (error) {
        console.warn('Failed to load state from storage:', error);
      }
    }

    /**
     * Clear state
     */
    clear() {
      this.state = {
        user: null,
        cart: [],
        products: [],
        categories: [],
        orders: [],
        isLoading: false,
        error: null,
        ui: {
          modal: null,
          sidebar: false,
          notifications: []
        }
      };
      localStorage.removeItem('app_state');
      this.notify('*', null, null);
    }

    /**
     * Reset to initial state
     */
    reset() {
      this.clear();
    }
  }

  // Initialize singleton
  if (typeof window.StateManager === 'undefined') {
    window.StateManager = StateManager;
    window.stateManager = new StateManager();
  }
})();

