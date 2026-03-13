/**
 * Unit tests for StorageService
 * Tests specific examples and edge cases for Local Storage operations
 */

// Mock localStorage
const localStorageMock = (() => {
  let store = {};
  
  return {
    getItem(key) {
      return store[key] || null;
    },
    setItem(key, value) {
      // Simulate quota exceeded for very large values
      if (value.length > 5000000) {
        const error = new Error('QuotaExceededError');
        error.name = 'QuotaExceededError';
        throw error;
      }
      store[key] = value.toString();
    },
    removeItem(key) {
      delete store[key];
    },
    clear() {
      store = {};
    },
    get length() {
      return Object.keys(store).length;
    },
    key(index) {
      const keys = Object.keys(store);
      return keys[index] || null;
    }
  };
})();

// Replace global localStorage with mock
global.localStorage = localStorageMock;

// Load StorageService by evaluating the code in the current context
const fs = require('fs');
const path = require('path');
const storageCode = fs.readFileSync(
  path.join(__dirname, '../../js/storage.js'),
  'utf8'
);

// Create a function to evaluate the code and return StorageService
const loadStorageService = () => {
  const module = { exports: {} };
  const func = new Function('module', 'exports', 'localStorage', storageCode + '\nreturn StorageService;');
  return func(module, module.exports, localStorage);
};

const StorageService = loadStorageService();

describe('StorageService', () => {
  beforeEach(() => {
    // Clear storage before each test
    localStorage.clear();
    // Clear console.error spy
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  describe('get method', () => {
    test('should retrieve and parse stored data', () => {
      const testData = { id: '123', text: 'Test task', completed: false };
      localStorage.setItem('test_key', JSON.stringify(testData));
      
      const result = StorageService.get('test_key');
      
      expect(result).toEqual(testData);
    });

    test('should return null for non-existent key', () => {
      const result = StorageService.get('non_existent_key');
      
      expect(result).toBeNull();
    });

    test('should return null and log error for corrupted JSON data', () => {
      localStorage.setItem('corrupted_key', '{invalid json}');
      
      const result = StorageService.get('corrupted_key');
      
      expect(result).toBeNull();
      expect(console.error).toHaveBeenCalled();
    });

    test('should handle empty string value', () => {
      localStorage.setItem('empty_key', '""');
      
      const result = StorageService.get('empty_key');
      
      expect(result).toBe('');
    });

    test('should handle array data', () => {
      const testArray = [
        { id: '1', text: 'Task 1' },
        { id: '2', text: 'Task 2' }
      ];
      localStorage.setItem('array_key', JSON.stringify(testArray));
      
      const result = StorageService.get('array_key');
      
      expect(result).toEqual(testArray);
    });
  });

  describe('set method', () => {
    test('should serialize and store data successfully', () => {
      const testData = { id: '456', name: 'GitHub', url: 'https://github.com' };
      
      const success = StorageService.set('test_key', testData);
      
      expect(success).toBe(true);
      const stored = JSON.parse(localStorage.getItem('test_key'));
      expect(stored).toEqual(testData);
    });

    test('should return false and log error when quota exceeded', () => {
      // Create a very large object to trigger quota error
      const largeData = 'x'.repeat(6000000);
      
      const success = StorageService.set('large_key', largeData);
      
      expect(success).toBe(false);
      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('Storage quota exceeded')
      );
    });

    test('should handle storing arrays', () => {
      const testArray = [1, 2, 3, 4, 5];
      
      const success = StorageService.set('array_key', testArray);
      
      expect(success).toBe(true);
      expect(JSON.parse(localStorage.getItem('array_key'))).toEqual(testArray);
    });

    test('should handle storing null value', () => {
      const success = StorageService.set('null_key', null);
      
      expect(success).toBe(true);
      expect(localStorage.getItem('null_key')).toBe('null');
    });

    test('should handle storing boolean values', () => {
      const success = StorageService.set('bool_key', true);
      
      expect(success).toBe(true);
      expect(JSON.parse(localStorage.getItem('bool_key'))).toBe(true);
    });
  });

  describe('remove method', () => {
    test('should remove data for given key', () => {
      localStorage.setItem('test_key', JSON.stringify({ data: 'test' }));
      
      StorageService.remove('test_key');
      
      expect(localStorage.getItem('test_key')).toBeNull();
    });

    test('should not throw error when removing non-existent key', () => {
      expect(() => {
        StorageService.remove('non_existent_key');
      }).not.toThrow();
    });

    test('should handle multiple removals', () => {
      localStorage.setItem('key1', 'value1');
      localStorage.setItem('key2', 'value2');
      
      StorageService.remove('key1');
      StorageService.remove('key2');
      
      expect(localStorage.getItem('key1')).toBeNull();
      expect(localStorage.getItem('key2')).toBeNull();
    });
  });

  describe('clear method', () => {
    test('should remove tasks and links data', () => {
      localStorage.setItem('productivity_dashboard_tasks', JSON.stringify([]));
      localStorage.setItem('productivity_dashboard_links', JSON.stringify([]));
      localStorage.setItem('other_key', 'should remain');
      
      StorageService.clear();
      
      expect(localStorage.getItem('productivity_dashboard_tasks')).toBeNull();
      expect(localStorage.getItem('productivity_dashboard_links')).toBeNull();
      expect(localStorage.getItem('other_key')).toBe('should remain');
    });

    test('should not throw error when clearing empty storage', () => {
      expect(() => {
        StorageService.clear();
      }).not.toThrow();
    });

    test('should handle clearing when only one key exists', () => {
      localStorage.setItem('productivity_dashboard_tasks', JSON.stringify([]));
      
      StorageService.clear();
      
      expect(localStorage.getItem('productivity_dashboard_tasks')).toBeNull();
    });
  });

  describe('integration scenarios', () => {
    test('should handle complete task storage lifecycle', () => {
      const tasks = [
        { id: '1', text: 'Task 1', completed: false, createdAt: Date.now() },
        { id: '2', text: 'Task 2', completed: true, createdAt: Date.now() }
      ];
      
      // Save tasks
      const saveSuccess = StorageService.set('productivity_dashboard_tasks', tasks);
      expect(saveSuccess).toBe(true);
      
      // Retrieve tasks
      const retrieved = StorageService.get('productivity_dashboard_tasks');
      expect(retrieved).toEqual(tasks);
      
      // Clear tasks
      StorageService.remove('productivity_dashboard_tasks');
      expect(StorageService.get('productivity_dashboard_tasks')).toBeNull();
    });

    test('should handle complete links storage lifecycle', () => {
      const links = [
        { id: '1', name: 'GitHub', url: 'https://github.com' },
        { id: '2', name: 'Google', url: 'https://google.com' }
      ];
      
      // Save links
      const saveSuccess = StorageService.set('productivity_dashboard_links', links);
      expect(saveSuccess).toBe(true);
      
      // Retrieve links
      const retrieved = StorageService.get('productivity_dashboard_links');
      expect(retrieved).toEqual(links);
      
      // Clear links
      StorageService.remove('productivity_dashboard_links');
      expect(StorageService.get('productivity_dashboard_links')).toBeNull();
    });
  });
});
