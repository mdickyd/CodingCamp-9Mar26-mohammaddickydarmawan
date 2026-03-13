/**
 * Main Application Initialization
 * Wires all components together and ensures proper initialization order
 * 
 * Validates: Requirements 9.1, 9.2, 9.3, 9.4, 12.2, 12.3, 12.4
 */

const ProductivityDashboard = {
  /**
   * Initialize the entire application
   * Sets up all components with error handling for missing DOM elements
   */
  init() {
    try {
      // Check if Local Storage is available
      this.checkStorageAvailability();

      // Initialize StorageService (already available globally)
      console.log('StorageService initialized');

      // Initialize ThemeManager component
      this.initializeThemeManager();

      // Initialize GreetingDisplay component
      this.initializeGreetingDisplay();

      // Initialize FocusTimer component
      this.initializeFocusTimer();

      // Initialize TaskManager component
      this.initializeTaskManager();

      // Initialize QuickLinks component
      this.initializeQuickLinks();

      console.log('Productivity Dashboard initialized successfully');
    } catch (error) {
      console.error('Error initializing Productivity Dashboard:', error);
      this.showErrorMessage('Failed to initialize the application. Please refresh the page.');
    }
  },

  /**
   * Check if Local Storage is available
   * Warns user if storage is unavailable (e.g., private browsing mode)
   */
  checkStorageAvailability() {
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
    } catch (error) {
      console.warn('Local Storage is not available. Data will not persist across sessions.');
      this.showWarningMessage('Storage unavailable: Your data will not be saved when you close the browser.');
    }
  },

  /**
   * Initialize ThemeManager component with error handling
   */
  initializeThemeManager() {
    // Check if ThemeManager module is loaded
    if (typeof ThemeManager === 'undefined') {
      console.error('ThemeManager module not loaded');
      return;
    }

    try {
      ThemeManager.init();
      console.log('ThemeManager initialized');
    } catch (error) {
      console.error('Error initializing ThemeManager:', error);
    }
  },

  /**
   * Initialize GreetingDisplay component with error handling
   */
  initializeGreetingDisplay() {
    // Check for required DOM elements
    const timeDisplay = document.getElementById('time-display');
    const dateDisplay = document.getElementById('date-display');
    const greetingText = document.getElementById('greeting-text');

    if (!timeDisplay || !dateDisplay || !greetingText) {
      console.error('GreetingDisplay: Missing required DOM elements');
      return;
    }

    // Check if GreetingDisplay module is loaded
    if (typeof GreetingDisplay === 'undefined') {
      console.error('GreetingDisplay module not loaded');
      return;
    }

    try {
      GreetingDisplay.init();
      console.log('GreetingDisplay initialized');
    } catch (error) {
      console.error('Error initializing GreetingDisplay:', error);
    }
  },

  /**
   * Initialize FocusTimer component with error handling
   */
  initializeFocusTimer() {
    // Check for required DOM elements
    const timerDisplay = document.getElementById('timer-display');
    const startBtn = document.getElementById('timer-start');
    const stopBtn = document.getElementById('timer-stop');
    const resetBtn = document.getElementById('timer-reset');

    if (!timerDisplay || !startBtn || !stopBtn || !resetBtn) {
      console.error('FocusTimer: Missing required DOM elements');
      return;
    }

    // Check if FocusTimer module is loaded
    if (typeof FocusTimer === 'undefined') {
      console.error('FocusTimer module not loaded');
      return;
    }

    try {
      FocusTimer.init();
      console.log('FocusTimer initialized');
    } catch (error) {
      console.error('Error initializing FocusTimer:', error);
    }
  },

  /**
   * Initialize TaskManager component with error handling
   */
  initializeTaskManager() {
    // Check for required DOM elements
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const taskList = document.getElementById('task-list');

    if (!taskForm || !taskInput || !taskList) {
      console.error('TaskManager: Missing required DOM elements');
      return;
    }

    // Check if TaskManager module is loaded
    if (typeof TaskManager === 'undefined') {
      console.error('TaskManager module not loaded');
      return;
    }

    try {
      TaskManager.init();
      console.log('TaskManager initialized');
    } catch (error) {
      console.error('Error initializing TaskManager:', error);
    }
  },

  /**
   * Initialize QuickLinks component with error handling
   */
  initializeQuickLinks() {
    // Check for required DOM elements
    const linkForm = document.getElementById('link-form');
    const linkNameInput = document.getElementById('link-name-input');
    const linkUrlInput = document.getElementById('link-url-input');
    const linkList = document.getElementById('link-list');

    if (!linkForm || !linkNameInput || !linkUrlInput || !linkList) {
      console.error('QuickLinks: Missing required DOM elements');
      return;
    }

    // Check if QuickLinks module is loaded
    if (typeof QuickLinks === 'undefined') {
      console.error('QuickLinks module not loaded');
      return;
    }

    try {
      QuickLinks.init();
      console.log('QuickLinks initialized');
    } catch (error) {
      console.error('Error initializing QuickLinks:', error);
    }
  },

  /**
   * Show error message to user
   * @param {string} message - Error message to display
   */
  showErrorMessage(message) {
    // Create error notification element
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-notification';
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background-color: #f44336;
      color: white;
      padding: 15px 20px;
      border-radius: 4px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      z-index: 9999;
      max-width: 90%;
      text-align: center;
    `;

    document.body.appendChild(errorDiv);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (errorDiv.parentNode) {
        errorDiv.parentNode.removeChild(errorDiv);
      }
    }, 5000);
  },

  /**
   * Show warning message to user
   * @param {string} message - Warning message to display
   */
  showWarningMessage(message) {
    // Create warning notification element
    const warningDiv = document.createElement('div');
    warningDiv.className = 'warning-notification';
    warningDiv.textContent = message;
    warningDiv.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background-color: #ff9800;
      color: white;
      padding: 15px 20px;
      border-radius: 4px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      z-index: 9999;
      max-width: 90%;
      text-align: center;
    `;

    document.body.appendChild(warningDiv);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (warningDiv.parentNode) {
        warningDiv.parentNode.removeChild(warningDiv);
      }
    }, 5000);
  }
};

// Add DOMContentLoaded event listener to start application
document.addEventListener('DOMContentLoaded', () => {
  ProductivityDashboard.init();
});
