/**
 * GreetingDisplay Module
 * Displays current time, date, and time-based greeting with custom name
 * Updates display every second
 */

const GreetingDisplay = {
  state: {
    intervalId: null,
    userName: null
  },

  /**
   * Initialize the greeting display component
   * Starts the update interval to refresh time/date every second
   */
  init() {
    // Load user name from storage
    this.loadUserName();
    
    // Setup edit name button
    this.setupEditNameButton();
    
    // Initial render
    this.render();
    
    // Update every second
    this.state.intervalId = setInterval(() => {
      this.render();
    }, 1000);
  },

  /**
   * Load user name from Local Storage
   */
  loadUserName() {
    this.state.userName = StorageService.get('productivity_dashboard_username');
  },

  /**
   * Save user name to Local Storage
   */
  saveUserName() {
    StorageService.set('productivity_dashboard_username', this.state.userName);
  },

  /**
   * Setup edit name button event listener
   */
  setupEditNameButton() {
    const editBtn = document.getElementById('edit-name-btn');
    if (editBtn) {
      editBtn.addEventListener('click', () => {
        const currentName = this.state.userName || '';
        const newName = prompt('Enter your name:', currentName);
        
        if (newName !== null) {
          this.state.userName = newName.trim() || null;
          this.saveUserName();
          this.render();
        }
      });
    }
  },

  /**
   * Update and return the current time in 12-hour format with AM/PM and seconds
   * @returns {string} Formatted time string (e.g., "3:45:30 PM")
   */
  updateTime() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();
    
    // Determine AM/PM
    const period = hours >= 12 ? 'PM' : 'AM';
    
    // Convert to 12-hour format
    hours = hours % 12;
    hours = hours === 0 ? 12 : hours; // 0 should be 12
    
    // Format minutes and seconds with leading zero
    const formattedMinutes = minutes.toString().padStart(2, '0');
    const formattedSeconds = seconds.toString().padStart(2, '0');
    
    return `${hours}:${formattedMinutes}:${formattedSeconds} ${period}`;
  },

  /**
   * Update and return the current date with day of week, month, and day
   * @returns {string} Formatted date string (e.g., "Monday, January 15")
   */
  updateDate() {
    const now = new Date();
    
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    
    const dayOfWeek = daysOfWeek[now.getDay()];
    const month = months[now.getMonth()];
    const day = now.getDate();
    
    return `${dayOfWeek}, ${month} ${day}`;
  },

  /**
   * Get time-based greeting based on the hour
   * @param {number} hour - Hour in 24-hour format (0-23)
   * @returns {string} Appropriate greeting for the time of day
   */
  getGreeting(hour) {
    if (hour >= 5 && hour <= 11) {
      return 'Good morning';
    } else if (hour >= 12 && hour <= 16) {
      return 'Good afternoon';
    } else if (hour >= 17 && hour <= 20) {
      return 'Good evening';
    } else {
      // Hours 21-23 and 0-4
      return 'Good night';
    }
  },

  /**
   * Update the DOM with current time, date, and greeting
   */
  render() {
    const now = new Date();
    const hour = now.getHours();
    
    const timeElement = document.getElementById('time-display');
    const dateElement = document.getElementById('date-display');
    const greetingElement = document.getElementById('greeting-text');
    
    if (timeElement) {
      timeElement.textContent = this.updateTime();
    }
    
    if (dateElement) {
      dateElement.textContent = this.updateDate();
    }
    
    if (greetingElement) {
      const greeting = this.getGreeting(hour);
      const nameText = this.state.userName ? `, ${this.state.userName}` : '';
      greetingElement.textContent = `${greeting}${nameText}`;
    }
  }
};
