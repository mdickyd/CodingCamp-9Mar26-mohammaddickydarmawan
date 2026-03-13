/**
 * Property-based tests for StorageService
 * Tests universal properties that should hold across all inputs
 */

const fc = require('fast-check');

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

// Load StorageService
const fs = require('fs');
const path = require('path');
const storageCode = fs.readFileSync(
  path.join(__dirname, '../../js/storage.js'),
  'utf8'
);

const loadStorageService = () => {
  const module = { exports: {} };
  const func = new Function('module', 'exports', 'localStorage', storageCode + '\nreturn StorageService;');
  return func(module, module.exports, localStorage);
};

const StorageService = loadStorageService();

describe('StorageService Property-Based Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  // Feature: productivity-dashboard, Property 13: Task Storage Round-Trip
  test('Property 13: Task storage round-trip preserves data', () => {
    /**
     * **Validates: Requirements 5.1, 5.2, 5.3, 5.4**
     * 
     * For any array of valid task objects, saving to Local Storage then loading
     * should return an equivalent array of tasks (same IDs, text, completion status,
     * and creation timestamps).
     */
    const taskArb = fc.record({
      id: fc.string({ minLength: 1 }),
      text: fc.string({ minLength: 1, maxLength: 500 }),
      completed: fc.boolean(),
      createdAt: fc.integer({ min: 0, max: Date.now() })
    });

    const tasksArrayArb = fc.array(taskArb, { minLength: 0, maxLength: 50 });

    fc.assert(
      fc.property(tasksArrayArb, (tasks) => {
        // Save tasks to storage
        const saveSuccess = StorageService.set('productivity_dashboard_tasks', tasks);
        
        // If save failed (e.g., quota exceeded), skip this test case
        if (!saveSuccess) {
          return true;
        }

        // Load tasks from storage
        const loadedTasks = StorageService.get('productivity_dashboard_tasks');

        // Verify loaded tasks match original tasks
        expect(loadedTasks).toEqual(tasks);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  // Feature: productivity-dashboard, Property 18: Quick Link Storage Round-Trip
  test('Property 18: Quick link storage round-trip preserves data', () => {
    /**
     * **Validates: Requirements 7.1, 7.2, 7.3**
     * 
     * For any array of valid quick link objects, saving to Local Storage then loading
     * should return an equivalent array of links (same IDs, names, and URLs).
     */
    const linkArb = fc.record({
      id: fc.string({ minLength: 1 }),
      name: fc.string({ minLength: 1, maxLength: 100 }),
      url: fc.oneof(
        fc.webUrl({ validSchemes: ['http'] }),
        fc.webUrl({ validSchemes: ['https'] })
      )
    });

    const linksArrayArb = fc.array(linkArb, { minLength: 0, maxLength: 30 });

    fc.assert(
      fc.property(linksArrayArb, (links) => {
        // Save links to storage
        const saveSuccess = StorageService.set('productivity_dashboard_links', links);
        
        // If save failed (e.g., quota exceeded), skip this test case
        if (!saveSuccess) {
          return true;
        }

        // Load links from storage
        const loadedLinks = StorageService.get('productivity_dashboard_links');

        // Verify loaded links match original links
        expect(loadedLinks).toEqual(links);
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('Property: Get returns null for non-existent keys', () => {
    /**
     * For any key that hasn't been set, get should return null.
     */
    fc.assert(
      fc.property(fc.string(), (key) => {
        // Ensure the key doesn't exist
        localStorage.clear();
        
        const result = StorageService.get(key);
        
        expect(result).toBeNull();
        
        return true;
      }),
      { numRuns: 100 }
    );
  });

  test('Property: Set then get returns the same value', () => {
    /**
     * For any key and JSON-serializable value, setting then getting should return
     * an equivalent value. Note: JSON serialization converts undefined to null,
     * so we need to normalize the expected value.
     */
    const serializableValueArb = fc.oneof(
      fc.string(),
      fc.integer(),
      fc.boolean(),
      fc.array(fc.string()),
      fc.array(fc.integer()),
      fc.object(),
      fc.constant(null)
    );

    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        serializableValueArb,
        (key, value) => {
          localStorage.clear();
          
          const saveSuccess = StorageService.set(key, value);
          
          // If save failed, skip this test case
          if (!saveSuccess) {
            return true;
          }
          
          const retrieved = StorageService.get(key);
          
          // Normalize the expected value through JSON round-trip
          // This handles undefined -> null conversion and other JSON quirks
          const normalized = JSON.parse(JSON.stringify(value));
          
          expect(retrieved).toEqual(normalized);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property: Remove eliminates the key', () => {
    /**
     * For any key that has been set, removing it should make get return null.
     */
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        fc.string(),
        (key, value) => {
          localStorage.clear();
          
          // Set a value
          StorageService.set(key, value);
          
          // Remove it
          StorageService.remove(key);
          
          // Verify it's gone
          const result = StorageService.get(key);
          expect(result).toBeNull();
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property: Clear removes application data', () => {
    /**
     * After calling clear, both tasks and links keys should return null.
     */
    fc.assert(
      fc.property(
        fc.array(fc.object()),
        fc.array(fc.object()),
        (tasks, links) => {
          localStorage.clear();
          
          // Set both tasks and links
          StorageService.set('productivity_dashboard_tasks', tasks);
          StorageService.set('productivity_dashboard_links', links);
          
          // Clear application data
          StorageService.clear();
          
          // Verify both are gone
          expect(StorageService.get('productivity_dashboard_tasks')).toBeNull();
          expect(StorageService.get('productivity_dashboard_links')).toBeNull();
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property: Multiple set operations preserve independence', () => {
    /**
     * Setting multiple different keys should not interfere with each other.
     */
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        fc.string({ minLength: 1 }),
        fc.string(),
        fc.string(),
        (key1, key2, value1, value2) => {
          // Ensure keys are different
          if (key1 === key2) {
            return true;
          }
          
          localStorage.clear();
          
          // Set both values
          StorageService.set(key1, value1);
          StorageService.set(key2, value2);
          
          // Verify both are retrievable independently
          expect(StorageService.get(key1)).toEqual(value1);
          expect(StorageService.get(key2)).toEqual(value2);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property: Set with same key overwrites previous value', () => {
    /**
     * Setting a key twice should result in the second value being stored.
     */
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        fc.string(),
        fc.string(),
        (key, value1, value2) => {
          localStorage.clear();
          
          // Set first value
          StorageService.set(key, value1);
          
          // Set second value (overwrite)
          StorageService.set(key, value2);
          
          // Verify second value is stored
          const result = StorageService.get(key);
          expect(result).toEqual(value2);
          
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
