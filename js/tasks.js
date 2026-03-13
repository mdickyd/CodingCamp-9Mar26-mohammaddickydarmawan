/**
 * TaskManager Component
 * Manages to-do list with CRUD operations, duplicate prevention, sorting, and Local Storage persistence
 * 
 * Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 5.1, 5.2, 5.3, 5.4
 */
const TaskManager = {
  state: {
    tasks: [], // Array of task objects
    sortBy: 'date-asc' // Current sort method
  },

  /**
   * Initializes the TaskManager component
   * Loads tasks from Local Storage and sets up event listeners
   */
  init() {
    this.loadTasks();
    this.loadSortPreference();
    this.setupEventListeners();
    this.render();
  },

  /**
   * Sets up event listeners for task form and interactions
   */
  setupEventListeners() {
    const taskForm = document.getElementById('task-form');
    if (taskForm) {
      taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('task-input');
        const text = input.value.trim();
        if (text) {
          const result = this.addTask(text);
          if (result.success) {
            input.value = '';
          } else {
            alert(result.message);
          }
        }
      });
    }

    // Sort dropdown
    const sortSelect = document.getElementById('task-sort');
    if (sortSelect) {
      sortSelect.value = this.state.sortBy;
      sortSelect.addEventListener('change', (e) => {
        this.state.sortBy = e.target.value;
        this.saveSortPreference();
        this.render();
      });
    }
  },

  /**
   * Load sort preference from Local Storage
   */
  loadSortPreference() {
    const savedSort = StorageService.get('productivity_dashboard_task_sort');
    if (savedSort) {
      this.state.sortBy = savedSort;
    }
  },

  /**
   * Save sort preference to Local Storage
   */
  saveSortPreference() {
    StorageService.set('productivity_dashboard_task_sort', this.state.sortBy);
  },

  /**
   * Loads tasks from Local Storage
   * @returns {Array} - Array of task objects
   */
  loadTasks() {
    const tasks = StorageService.get('productivity_dashboard_tasks');
    this.state.tasks = tasks || [];
    return this.state.tasks;
  },

  /**
   * Creates a new task with the given text
   * Prevents duplicate tasks
   * @param {string} text - The task description
   * @returns {Object} - Result object with success status and message
   */
  addTask(text) {
    const trimmedText = text.trim();
    if (!trimmedText) {
      return { success: false, message: 'Task cannot be empty.' };
    }

    // Check for duplicate tasks (case-insensitive)
    const isDuplicate = this.state.tasks.some(task => 
      task.text.toLowerCase() === trimmedText.toLowerCase()
    );

    if (isDuplicate) {
      return { 
        success: false, 
        message: 'This task already exists! Please enter a different task.' 
      };
    }

    const task = {
      id: `${Date.now()}.${Math.random()}`,
      text: trimmedText,
      completed: false,
      createdAt: Date.now()
    };

    this.state.tasks.push(task);
    this.saveTasks();
    this.render();
    
    return { success: true, message: 'Task added successfully.' };
  },

  /**
   * Updates the text of an existing task
   * @param {string} id - The task ID
   * @param {string} newText - The new task text
   */
  editTask(id, newText) {
    const trimmedText = newText.trim();
    if (!trimmedText) {
      return;
    }

    const task = this.state.tasks.find(t => t.id === id);
    if (task) {
      task.text = trimmedText;
      this.saveTasks();
      this.render();
    }
  },

  /**
   * Toggles the completion status of a task
   * @param {string} id - The task ID
   */
  toggleTask(id) {
    const task = this.state.tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      this.saveTasks();
      this.render();
    }
  },

  /**
   * Removes a task from the list
   * @param {string} id - The task ID
   */
  deleteTask(id) {
    this.state.tasks = this.state.tasks.filter(t => t.id !== id);
    this.saveTasks();
    this.render();
  },

  /**
   * Persists current tasks to Local Storage
   */
  saveTasks() {
    StorageService.set('productivity_dashboard_tasks', this.state.tasks);
  },

  /**
   * Sort tasks based on current sort preference
   * @param {Array} tasks - Array of tasks to sort
   * @returns {Array} - Sorted array of tasks
   */
  sortTasks(tasks) {
    const sorted = [...tasks];
    
    switch (this.state.sortBy) {
      case 'date-asc':
        return sorted.sort((a, b) => a.createdAt - b.createdAt);
      
      case 'date-desc':
        return sorted.sort((a, b) => b.createdAt - a.createdAt);
      
      case 'alpha-asc':
        return sorted.sort((a, b) => a.text.toLowerCase().localeCompare(b.text.toLowerCase()));
      
      case 'alpha-desc':
        return sorted.sort((a, b) => b.text.toLowerCase().localeCompare(a.text.toLowerCase()));
      
      default:
        return sorted.sort((a, b) => a.createdAt - b.createdAt);
    }
  },

  /**
   * Updates the DOM with the current task list
   */
  render() {
    const taskList = document.getElementById('task-list');
    if (!taskList) {
      return;
    }

    // Sort tasks based on current preference
    const sortedTasks = this.sortTasks(this.state.tasks);

    taskList.innerHTML = sortedTasks.map(task => `
      <li class="task-item ${task.completed ? 'task-completed' : ''}" data-task-id="${task.id}">
        <div class="task-content">
          <input 
            type="checkbox" 
            class="task-checkbox" 
            ${task.completed ? 'checked' : ''}
            aria-label="Mark task as ${task.completed ? 'incomplete' : 'complete'}"
          >
          <span class="task-text ${task.completed ? 'completed' : ''}">${this.escapeHtml(task.text)}</span>
        </div>
        <div class="task-actions">
          <button class="btn-icon btn-edit" aria-label="Edit task">
            <span>✏️</span>
          </button>
          <button class="btn-icon btn-delete" aria-label="Delete task">
            <span>🗑️</span>
          </button>
        </div>
      </li>
    `).join('');

    // Attach event listeners to task items
    this.attachTaskEventListeners();
  },

  /**
   * Attaches event listeners to task items for interactions
   */
  attachTaskEventListeners() {
    const taskList = document.getElementById('task-list');
    if (!taskList) {
      return;
    }

    // Checkbox toggle
    taskList.querySelectorAll('.task-checkbox').forEach(checkbox => {
      checkbox.addEventListener('change', (e) => {
        const taskItem = e.target.closest('.task-item');
        const taskId = taskItem.dataset.taskId;
        this.toggleTask(taskId);
      });
    });

    // Edit button
    taskList.querySelectorAll('.btn-edit').forEach(button => {
      button.addEventListener('click', (e) => {
        const taskItem = e.target.closest('.task-item');
        const taskId = taskItem.dataset.taskId;
        const task = this.state.tasks.find(t => t.id === taskId);
        
        if (task) {
          const newText = prompt('Edit task:', task.text);
          if (newText !== null) {
            this.editTask(taskId, newText);
          }
        }
      });
    });

    // Delete button
    taskList.querySelectorAll('.btn-delete').forEach(button => {
      button.addEventListener('click', (e) => {
        const taskItem = e.target.closest('.task-item');
        const taskId = taskItem.dataset.taskId;
        this.deleteTask(taskId);
      });
    });
  },

  /**
   * Escapes HTML special characters to prevent XSS
   * @param {string} text - The text to escape
   * @returns {string} - Escaped text
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
};

// Export for use in other modules (if using ES6 modules)
// export default TaskManager;

// For vanilla JS without modules, TaskManager is available globally
