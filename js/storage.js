/**
 * StorageService - Unified interface to Local Storage API
 * 
 * Provides methods for storing, retrieving, and managing data in Local Storage
 * with built-in error handling for quota exceeded and corrupted data scenarios.
 */
const StorageService = {
  /**
   * Retrieves and parses data from Local Storage
   * @param {string} key - The storage key to retrieve
   * @returns {any|null} - Parsed data or null if not found or error occurs
   */
  get(key) {
    try {
      const item = localStorage.getItem(key);
      if (item === null) {
        return null;
      }
      return JSON.parse(item);
    } catch (error) {
      // Handle corrupted data or JSON parse errors
      console.error(`Error reading from Local Storage (key: ${key}):`, error);
      return null;
    }
  },

  /**
   * Serializes and stores data in Local Storage
   * @param {string} key - The storage key to use
   * @param {any} value - The value to store (will be JSON serialized)
   * @returns {boolean} - True if successful, false if error occurs
   */
  set(key, value) {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
      return true;
    } catch (error) {
      // Handle quota exceeded or other storage errors
      if (error.name === 'QuotaExceededError') {
        console.error('Storage quota exceeded. Unable to save data.');
      } else {
        console.error(`Error writing to Local Storage (key: ${key}):`, error);
      }
      return false;
    }
  },

  /**
   * Removes data for the given key from Local Storage
   * @param {string} key - The storage key to remove
   */
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing from Local Storage (key: ${key}):`, error);
    }
  },

  /**
   * Clears all application data from Local Storage
   * Removes both tasks and links data
   */
  clear() {
    try {
      localStorage.removeItem('productivity_dashboard_tasks');
      localStorage.removeItem('productivity_dashboard_links');
    } catch (error) {
      console.error('Error clearing Local Storage:', error);
    }
  }
};

// Export for use in other modules (if using ES6 modules)
// export default StorageService;

// For vanilla JS without modules, StorageService is available globally
