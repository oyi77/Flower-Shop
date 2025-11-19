// Storage utility - KISS: Simple wrapper for localStorage
// Prevent redeclaration if already loaded
// Note: Browser has a built-in Storage API, but it doesn't have get/set methods
// We check if Storage.get exists to determine if our custom Storage is already defined
if (typeof window.Storage === 'undefined' || typeof window.Storage.get !== 'function') {
  window.Storage = {
    get(key) {
      try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
      } catch (error) {
        console.error(`Error reading ${key} from storage:`, error);
        return null;
      }
    },

    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (error) {
        console.error(`Error writing ${key} to storage:`, error);
        return false;
      }
    },

    remove(key) {
      try {
        localStorage.removeItem(key);
        return true;
      } catch (error) {
        console.error(`Error removing ${key} from storage:`, error);
        return false;
      }
    },

    clear() {
      try {
        localStorage.clear();
        return true;
      } catch (error) {
        console.error('Error clearing storage:', error);
        return false;
      }
    }
  };
  
  console.log('✅ Storage utility initialized');
} else {
  console.log('✅ Storage utility already exists');
}

