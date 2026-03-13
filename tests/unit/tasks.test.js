/**
 * Unit tests for TaskManager
 * Tests CRUD operations, persistence, and DOM rendering
 * 
 * Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 5.1, 5.2, 5.3, 5.4
 */

// Mock localStorage
const localStorageMock = (() => {
  let store = {};
  
  return {
    getItem(key) {
      return store[key] || null;
    },
    setItem(key, value) {
      store[key] = value.toString();
    },
    removeItem(key) {
      delete store[key];
    },
    clear() {
      store = {};
    }
  };
})();

global.localStorage = localStorageMock;

// Mock DOM
document.body.innerHTML = `
  <form id="task-form">
    <input type="text" id="task-input" />
    <button type="submit">Add</button>
  </form>
  <ul id="task-list"></ul>
`;

// Load dependencies
const fs = require('fs');
const path = require('path');

const storageCode = fs.readFileSync(
  path.join(__dirname, '../../js/storage.js'),
  'utf8'
);
const tasksCode = fs.readFileSync(
  path.join(__dirname, '../../js/tasks.js'),
  'utf8'
);

// Evaluate StorageService first
const loadStorageService = () => {
  const func = new Function('localStorage', storageCode + '\nreturn StorageService;');
  return func(localStorage);
};

const StorageService = loadStorageService();
global.StorageService = StorageService;

// Evaluate TaskManager with StorageService available
const loadTaskManager = () => {
  const func = new Function('localStorage', 'document', 'StorageService', tasksCode + '\nreturn TaskManager;');
  return func(localStorage, document, StorageService);
};

const TaskManager = loadTaskManager();

describe('TaskManager', () => {
  beforeEach(() => {
    // Clear storage and reset state
    localStorage.clear();
    TaskManager.state.tasks = [];
    
    // Reset DOM
    document.body.innerHTML = `
      <form id="task-form">
        <input type="text" id="task-input" />
        <button type="submit">Add</button>
      </form>
      <ul id="task-list"></ul>
    `;
    
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  describe('init method', () => {
    test('should load tasks from storage on initialization', () => {
      const existingTasks = [
        { id: '1', text: 'Existing task', completed: false, createdAt: Date.now() }
      ];
      localStorage.setItem('productivity_dashboard_tasks', JSON.stringify(existingTasks));
      
      TaskManager.init();
      
      expect(TaskManager.state.tasks).toEqual(existingTasks);
    });

    test('should initialize with empty array when no tasks in storage', () => {
      TaskManager.init();
      
      expect(TaskManager.state.tasks).toEqual([]);
    });
  });

  describe('addTask method', () => {
    test('should create new task with given text', () => {
      const taskText = 'Complete project documentation';
      
      TaskManager.addTask(taskText);
      
      expect(TaskManager.state.tasks).toHaveLength(1);
      expect(TaskManager.state.tasks[0].text).toBe(taskText);
      expect(TaskManager.state.tasks[0].completed).toBe(false);
    });

    test('should generate unique ID for each task', () => {
      TaskManager.addTask('Task 1');
      TaskManager.addTask('Task 2');
      
      const ids = TaskManager.state.tasks.map(t => t.id);
      expect(ids[0]).not.toBe(ids[1]);
    });

    test('should set createdAt timestamp', () => {
      const beforeTime = Date.now();
      TaskManager.addTask('New task');
      const afterTime = Date.now();
      
      const task = TaskManager.state.tasks[0];
      expect(task.createdAt).toBeGreaterThanOrEqual(beforeTime);
      expect(task.createdAt).toBeLessThanOrEqual(afterTime);
    });

    test('should trim whitespace from task text', () => {
      TaskManager.addTask('  Task with spaces  ');
      
      expect(TaskManager.state.tasks[0].text).toBe('Task with spaces');
    });

    test('should not create task with empty text', () => {
      TaskManager.addTask('');
      TaskManager.addTask('   ');
      
      expect(TaskManager.state.tasks).toHaveLength(0);
    });

    test('should persist task to Local Storage', () => {
      TaskManager.addTask('New task');
      
      const stored = JSON.parse(localStorage.getItem('productivity_dashboard_tasks'));
      expect(stored).toHaveLength(1);
      expect(stored[0].text).toBe('New task');
    });

    test('should handle special characters in task text', () => {
      const specialText = 'Task with <html> & "quotes"';
      TaskManager.addTask(specialText);
      
      expect(TaskManager.state.tasks[0].text).toBe(specialText);
    });
  });

  describe('editTask method', () => {
    test('should update task text', () => {
      TaskManager.addTask('Original text');
      const taskId = TaskManager.state.tasks[0].id;
      
      TaskManager.editTask(taskId, 'Updated text');
      
      expect(TaskManager.state.tasks[0].text).toBe('Updated text');
    });

    test('should trim whitespace from new text', () => {
      TaskManager.addTask('Original');
      const taskId = TaskManager.state.tasks[0].id;
      
      TaskManager.editTask(taskId, '  Updated  ');
      
      expect(TaskManager.state.tasks[0].text).toBe('Updated');
    });

    test('should not update task with empty text', () => {
      TaskManager.addTask('Original');
      const taskId = TaskManager.state.tasks[0].id;
      
      TaskManager.editTask(taskId, '');
      
      expect(TaskManager.state.tasks[0].text).toBe('Original');
    });

    test('should persist changes to Local Storage', () => {
      TaskManager.addTask('Original');
      const taskId = TaskManager.state.tasks[0].id;
      
      TaskManager.editTask(taskId, 'Updated');
      
      const stored = JSON.parse(localStorage.getItem('productivity_dashboard_tasks'));
      expect(stored[0].text).toBe('Updated');
    });

    test('should handle editing non-existent task gracefully', () => {
      TaskManager.addTask('Task 1');
      
      expect(() => {
        TaskManager.editTask('non-existent-id', 'New text');
      }).not.toThrow();
      
      expect(TaskManager.state.tasks[0].text).toBe('Task 1');
    });
  });

  describe('toggleTask method', () => {
    test('should toggle completion status from false to true', () => {
      TaskManager.addTask('Task to complete');
      const taskId = TaskManager.state.tasks[0].id;
      
      TaskManager.toggleTask(taskId);
      
      expect(TaskManager.state.tasks[0].completed).toBe(true);
    });

    test('should toggle completion status from true to false', () => {
      TaskManager.addTask('Task');
      const taskId = TaskManager.state.tasks[0].id;
      TaskManager.state.tasks[0].completed = true;
      
      TaskManager.toggleTask(taskId);
      
      expect(TaskManager.state.tasks[0].completed).toBe(false);
    });

    test('should persist toggle to Local Storage', () => {
      TaskManager.addTask('Task');
      const taskId = TaskManager.state.tasks[0].id;
      
      TaskManager.toggleTask(taskId);
      
      const stored = JSON.parse(localStorage.getItem('productivity_dashboard_tasks'));
      expect(stored[0].completed).toBe(true);
    });

    test('should handle toggling non-existent task gracefully', () => {
      TaskManager.addTask('Task 1');
      
      expect(() => {
        TaskManager.toggleTask('non-existent-id');
      }).not.toThrow();
    });
  });

  describe('deleteTask method', () => {
    test('should remove task from list', () => {
      TaskManager.addTask('Task to delete');
      const taskId = TaskManager.state.tasks[0].id;
      
      TaskManager.deleteTask(taskId);
      
      expect(TaskManager.state.tasks).toHaveLength(0);
    });

    test('should remove correct task when multiple exist', () => {
      TaskManager.addTask('Task 1');
      TaskManager.addTask('Task 2');
      TaskManager.addTask('Task 3');
      const task2Id = TaskManager.state.tasks[1].id;
      
      TaskManager.deleteTask(task2Id);
      
      expect(TaskManager.state.tasks).toHaveLength(2);
      expect(TaskManager.state.tasks.find(t => t.id === task2Id)).toBeUndefined();
      expect(TaskManager.state.tasks[0].text).toBe('Task 1');
      expect(TaskManager.state.tasks[1].text).toBe('Task 3');
    });

    test('should persist deletion to Local Storage', () => {
      TaskManager.addTask('Task 1');
      TaskManager.addTask('Task 2');
      const task1Id = TaskManager.state.tasks[0].id;
      
      TaskManager.deleteTask(task1Id);
      
      const stored = JSON.parse(localStorage.getItem('productivity_dashboard_tasks'));
      expect(stored).toHaveLength(1);
      expect(stored[0].text).toBe('Task 2');
    });

    test('should handle deleting non-existent task gracefully', () => {
      TaskManager.addTask('Task 1');
      const initialLength = TaskManager.state.tasks.length;
      
      expect(() => {
        TaskManager.deleteTask('non-existent-id');
      }).not.toThrow();
      
      expect(TaskManager.state.tasks).toHaveLength(initialLength);
    });
  });

  describe('render method', () => {
    test('should display tasks in creation order', () => {
      // Add tasks with specific timestamps
      const task1 = { id: '1', text: 'First', completed: false, createdAt: 1000 };
      const task2 = { id: '2', text: 'Second', completed: false, createdAt: 2000 };
      const task3 = { id: '3', text: 'Third', completed: false, createdAt: 3000 };
      
      TaskManager.state.tasks = [task2, task1, task3]; // Out of order
      TaskManager.render();
      
      const taskList = document.getElementById('task-list');
      const taskItems = taskList.querySelectorAll('.task-item');
      
      expect(taskItems[0].querySelector('.task-text').textContent).toBe('First');
      expect(taskItems[1].querySelector('.task-text').textContent).toBe('Second');
      expect(taskItems[2].querySelector('.task-text').textContent).toBe('Third');
    });

    test('should apply completion styling to completed tasks', () => {
      TaskManager.state.tasks = [
        { id: '1', text: 'Completed task', completed: true, createdAt: Date.now() }
      ];
      
      TaskManager.render();
      
      const taskItem = document.querySelector('.task-item');
      expect(taskItem.classList.contains('task-completed')).toBe(true);
      
      const taskText = taskItem.querySelector('.task-text');
      expect(taskText.classList.contains('completed')).toBe(true);
    });

    test('should not apply completion styling to incomplete tasks', () => {
      TaskManager.state.tasks = [
        { id: '1', text: 'Incomplete task', completed: false, createdAt: Date.now() }
      ];
      
      TaskManager.render();
      
      const taskItem = document.querySelector('.task-item');
      expect(taskItem.classList.contains('task-completed')).toBe(false);
      
      const taskText = taskItem.querySelector('.task-text');
      expect(taskText.classList.contains('completed')).toBe(false);
    });

    test('should check checkbox for completed tasks', () => {
      TaskManager.state.tasks = [
        { id: '1', text: 'Task', completed: true, createdAt: Date.now() }
      ];
      
      TaskManager.render();
      
      const checkbox = document.querySelector('.task-checkbox');
      expect(checkbox.checked).toBe(true);
    });

    test('should escape HTML in task text', () => {
      TaskManager.state.tasks = [
        { id: '1', text: '<script>alert("xss")</script>', completed: false, createdAt: Date.now() }
      ];
      
      TaskManager.render();
      
      const taskText = document.querySelector('.task-text');
      expect(taskText.innerHTML).not.toContain('<script>');
      expect(taskText.textContent).toContain('<script>');
    });

    test('should render empty list when no tasks', () => {
      TaskManager.state.tasks = [];
      
      TaskManager.render();
      
      const taskList = document.getElementById('task-list');
      expect(taskList.innerHTML.trim()).toBe('');
    });
  });

  describe('persistence integration', () => {
    test('should maintain task data through save and load cycle', () => {
      const tasks = [
        { id: '1', text: 'Task 1', completed: false, createdAt: 1000 },
        { id: '2', text: 'Task 2', completed: true, createdAt: 2000 }
      ];
      
      TaskManager.state.tasks = tasks;
      TaskManager.saveTasks();
      
      TaskManager.state.tasks = [];
      TaskManager.loadTasks();
      
      expect(TaskManager.state.tasks).toEqual(tasks);
    });

    test('should handle complete task lifecycle with persistence', () => {
      // Create task
      TaskManager.addTask('New task');
      const taskId = TaskManager.state.tasks[0].id;
      
      // Edit task
      TaskManager.editTask(taskId, 'Updated task');
      
      // Toggle completion
      TaskManager.toggleTask(taskId);
      
      // Simulate page reload
      TaskManager.state.tasks = [];
      TaskManager.loadTasks();
      
      expect(TaskManager.state.tasks).toHaveLength(1);
      expect(TaskManager.state.tasks[0].text).toBe('Updated task');
      expect(TaskManager.state.tasks[0].completed).toBe(true);
    });
  });

  describe('escapeHtml method', () => {
    test('should escape HTML special characters', () => {
      const escaped = TaskManager.escapeHtml('<div>Test & "quotes"</div>');
      
      expect(escaped).not.toContain('<div>');
      expect(escaped).toContain('&lt;');
      expect(escaped).toContain('&gt;');
      expect(escaped).toContain('&amp;');
      // Note: textContent doesn't convert quotes to &quot;, only innerHTML does
    });

    test('should handle plain text without changes', () => {
      const text = 'Plain text without special chars';
      const escaped = TaskManager.escapeHtml(text);
      
      expect(escaped).toBe(text);
    });
  });
});
