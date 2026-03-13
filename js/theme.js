/**
 * ThemeManager Module
 * Manages light/dark mode toggle with Local Storage persistence
 */

const ThemeManager = {
  state: {
    isDarkMode: false
  },

  /**
   * Initialize the theme manager
   * Loads saved theme preference and sets up toggle button
   */
  init() {
    this.loadTheme();
    this.setupToggleButton();
    this.applyTheme();
  },

  /**
   * Load theme preference from Local Storage
   */
  loadTheme() {
    const savedTheme = StorageService.get('productivity_dashboard_theme');
    this.state.isDarkMode = savedTheme === 'dark';
  },

  /**
   * Save theme preference to Local Storage
   */
  saveTheme() {
    const theme = this.state.isDarkMode ? 'dark' : 'light';
    StorageService.set('productivity_dashboard_theme', theme);
  },

  /**
   * Setup theme toggle button event listener
   */
  setupToggleButton() {
    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        this.toggleTheme();
      });
    }
  },

  /**
   * Toggle between light and dark mode
   */
  toggleTheme() {
    this.state.isDarkMode = !this.state.isDarkMode;
    this.saveTheme();
    this.applyTheme();
    this.updateToggleButton();
  },

  /**
   * Apply the current theme to the document
   */
  applyTheme() {
    if (this.state.isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
    this.updateToggleButton();
  },

  /**
   * Update toggle button icon based on current theme
   */
  updateToggleButton() {
    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.textContent = this.state.isDarkMode ? '☀️' : '🌙';
      toggleBtn.setAttribute('aria-label', 
        this.state.isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
  }
};
